<?php
/*+***********************************************************************************
 * The contents of this file are subject to the vtiger CRM Public License Version 1.0
 * ("License"); You may not use this file except in compliance with the License
 * The Original Code is:  vtiger CRM Open Source
 * The Initial Developer of the Original Code is vtiger.
 * Portions created by vtiger are Copyright (C) vtiger.
 * All Rights Reserved.
 *************************************************************************************/

// Ensure logging subsystem is initialized
require_once 'include/logging.php';

class Leads_TriggerCall_Action extends Vtiger_Action_Controller {

    public function checkPermission(Vtiger_Request $request) {
        $currentUser = Users_Record_Model::getCurrentUserModel();
        if (!$currentUser || empty($currentUser->getId())) {
            throw new AppException('LBL_PERMISSION_DENIED');
        }
        $recordId = $request->get('record');
        if ($recordId) {
            $recordModel = Vtiger_Record_Model::getInstanceById($recordId, 'Leads');
            // if (!$recordModel || !$recordModel->isViewable()) {
            //     throw new AppException('LBL_PERMISSION_DENIED');
            // }
        }
        return true;
    }

    public function process(Vtiger_Request $request) {
        global $log; // vtiger logger
        // Use a logger that is enabled in this vtiger build to ensure logs are written
        $log = LoggerManager::getLogger('MIGRATION');
 
        $response = new Vtiger_Response();
      
        try {
            $phone = trim($request->get('phone'));
            $recordId = $request->get('record');
            $endpoint = $request->get('endpoint');
            $method = strtoupper($request->get('method'));
            
            if (empty($method)) { $method = defined('LEADS_EXTERNAL_CALL_METHOD') ? strtoupper(LEADS_EXTERNAL_CALL_METHOD) : 'POST'; }

            if (empty($endpoint)) {
                if (defined('LEADS_EXTERNAL_CALL_ENDPOINT')) {
                    $endpoint = LEADS_EXTERNAL_CALL_ENDPOINT;
                }
            }

            if ($log) $log->debug('[Leads_TriggerCall_Action] Incoming params: phone='.print_r($phone,true).', record='.$recordId.', endpoint='.$endpoint.', method='.$method);

            if (empty($endpoint)) {
                $response->setError(400, 'External call endpoint not configured. Provide "endpoint" parameter or define LEADS_EXTERNAL_CALL_ENDPOINT in config.inc.php');
                if ($log) $log->debug('[Leads_TriggerCall_Action] Missing endpoint error');
                $response->emit();
                return;
            }

            if (empty($phone)) {
                $response->setError(400, 'Phone number is required');
                if ($log) $log->debug('[Leads_TriggerCall_Action] Missing phone error');
                $response->emit();
                return;
            }

            // Build payload
            $payload = array(
                'phone' => $phone,
                'record' => $recordId,
                'module' => 'Leads',
                'user_id' => Users_Record_Model::getCurrentUserModel()->getId(),
                'crm_url' => vglobal('site_URL'),
            );
            // Merge any extra params safely
            $extra = $request->get('extra');
            if (is_array($extra)) {
                foreach ($extra as $k => $v) {
                    $payload[$k] = $v;
                }
            }

            // Prepare headers if configured (initialized early so we can adjust inside blocks)
            $headers = array();
            if (defined('LEADS_EXTERNAL_CALL_AUTH')) {
                $headers['Authorization'] = LEADS_EXTERNAL_CALL_AUTH;
            }
            if (defined('LEADS_EXTERNAL_CALL_HEADERS')) {
                $configHeaders = LEADS_EXTERNAL_CALL_HEADERS;
                if (is_string($configHeaders)) {
                    $decoded = @json_decode($configHeaders, true);
                    if (is_array($decoded)) {
                        $configHeaders = $decoded;
                    }
                }
                if (is_array($configHeaders)) {
                    foreach ($configHeaders as $hk => $hv) {
                        $headers[$hk] = $hv;
                    }
                }
            }

            // Prefer VitelGlobal Click-to-Call mapping when endpoint matches
            if (stripos($endpoint, 'clicktocall/index.php') !== false) {
                $fromnum = defined('LEADS_VG_LINE') ? LEADS_VG_LINE : $request->get('fromnum'); // default to configured extension
                if (empty($fromnum)) { $fromnum = $phone; } // fallback (not ideal)
                $vitelusername = defined('LEADS_VG_USERNAME') ? LEADS_VG_USERNAME : $request->get('vitelusername');
                $payload = array(
                    'fromnum' => $fromnum,
                    'tonum'   => $phone,
                    'vitelusername' => $vitelusername,
                );
                $method = 'GET';
                // Remove JSON Content-Type for GET
                if (isset($headers['Content-Type']) && stripos($headers['Content-Type'], 'application/json') !== false) {
                    unset($headers['Content-Type']);
                }
            }
            // Backward compatibility: VitelGlobal Call Records API mapping (if endpoint matches). Defaults: line=clicked phone (fallback), dates=today.
            else if (stripos($endpoint, 'vitelglobal_callrecords.php') !== false) {
                $vgUser = defined('LEADS_VG_USERNAME') ? LEADS_VG_USERNAME : $request->get('vg_username');
                $vgPass = defined('LEADS_VG_PASSWORD') ? LEADS_VG_PASSWORD : $request->get('vg_password');
                $vgLine = defined('LEADS_VG_LINE') ? LEADS_VG_LINE : $phone;
                $startdate = $request->get('startdate');
                $enddate = $request->get('enddate');
                if (empty($startdate)) { $startdate = date('Y-m-d'); }
                if (empty($enddate)) { $enddate = date('Y-m-d'); }

                $payload = array(
                    // include both lowercase and capitalized keys to satisfy case-sensitive APIs
                    'username'  => $vgUser,
                    'Username'  => $vgUser,
                    'password'  => $vgPass,
                    'Password'  => $vgPass,
                    'line'      => $vgLine,
                    'Line'      => $vgLine,
                    'startdate' => $startdate,
                    'enddate'   => $enddate,
                );
                $method = 'GET';
                // Ensure Content-Type header does not force JSON for GET call
                if (isset($headers['Content-Type']) && stripos($headers['Content-Type'], 'application/json') !== false) {
                    unset($headers['Content-Type']);
                }
            }

            if ($log) $log->debug('[Leads_TriggerCall_Action] Endpoint: '.$endpoint.' | Method: '.$method.' | Headers: '.print_r($headers,true).' | Payload: '.print_r($payload,true));

            // Execute HTTP call
            include_once 'vtlib/Vtiger/Net/Client.php';
            $client = new Vtiger_Net_Client($endpoint);
            if (!empty($headers)) { $client->setHeaders($headers); }

            // // Optional timeout
            // if (defined('LEADS_EXTERNAL_CALL_TIMEOUT')) {
            //     $client->setTimeout((int) LEADS_EXTERNAL_CALL_TIMEOUT);
            // }

            $raw = null;
            $isJson = false;
            foreach ($headers as $hk => $hv) {
                if (stripos($hk, 'content-type') !== false && stripos($hv, 'application/json') !== false) {
                    $isJson = true; break;
                }
            }
            if ($method === 'GET') {
                $raw = $client->doGet($payload, true);

            } else {
                if ($isJson) {
                    $raw = $client->doPost(json_encode($payload), true);
                } else {
                    $raw = $client->doPost($payload, true);
                }
            }
            if ($log) $log->debug('[Leads_TriggerCall_Action] Raw response: '.(is_string($raw) ? substr($raw,0,1000) : print_r($raw,true)));
            
            // Attempt to decode JSON
            $msg = (stripos($endpoint, 'clicktocall/index.php') !== false) ? 'Click-to-call initiated' : 'Call initiated';
            $data = $endpoint;
            if (is_array($raw) && isset($raw['result'])) {
                // Some wrappers return array
                $data = $raw['result'];
            } else if (is_string($raw)) {
                $json = json_decode($raw, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $data = $json;
                } else {
                    // Try XML if JSON failed
                    $trimmed = ltrim($raw);
                    if (strlen($trimmed) > 0 && $trimmed[0] === '<') {
                        $xml = @simplexml_load_string($raw);
                        if ($xml !== false) {
                            $data = json_decode(json_encode($xml), true);
                            $msg = (stripos($endpoint, 'clicktocall/index.php') !== false) ? 'Click-to-call responded (XML)' : 'External API responded (XML)';
                            // Try to compute item count for friendlier message
                            $count = 0;
                            if (is_array($data)) {
                                if (isset($data['totalnoofrecords'])) {
                                    $count = (int)$data['totalnoofrecords'];
                                } else if (isset($data['record'])) {
                                    $count = is_array($data['record']) ? (isset($data['record'][0]) ? count($data['record']) : 1) : 1;
                                } else {
                                    $count = count($data);
                                }
                            }
                            if ($count || $count === 0) { $msg .= ' - items: '.$count; }
                        } else {
                            $msg = trim(substr($raw, 0, 300));
                        }
                    } else {
                        $msg = trim(substr($raw, 0, 300));
                    }
                }
            } else if (is_array($raw)) {
                $data = $raw;
            }

            if ($log) $log->debug('[Leads_TriggerCall_Action] Decoded data: '.print_r($data,true));

            if ($data && is_array($data)) {
                if (isset($data['message'])) { $msg = $data['message']; }
                else if (isset($data['msg'])) { $msg = $data['msg']; }
                else if (isset($data['status'])) { $msg = ((stripos($endpoint, 'clicktocall/index.php') !== false) ? 'Click-to-call: ' : 'Call initiated: ').$data['status']; }
            }

            $response->setResult(array(
                'message' => $msg,
                'data' => $data,
                'status' => $data['status'],
                'payload'=> $payload
            ));
            $response->emit();
            return;
        } catch (Exception $e) {
            if ($log) $log->debug('[Leads_TriggerCall_Action][ERROR] '.$e->getMessage().' at '.$e->getFile().':'.$e->getLine());
            $response->setError(500, $e->getMessage());
            $response->emit();
            return;
        }
        $response->emit();
    }
}
