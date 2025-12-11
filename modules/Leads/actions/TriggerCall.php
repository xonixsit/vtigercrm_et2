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

class Leads_TriggerCall_Action extends Vtiger_Action_Controller
{

     public function checkPermission(Vtiger_Request $request) {
        // Optionally, you can add permission checks here
        return true;
    }

    public function process(Vtiger_Request $request) {
        $currentUser = Users_Record_Model::getCurrentUserModel();
        $pbxExtension = $currentUser->get('phone_crm_extension');
        //$pbxExtension = '203';
        // Get phone number from POST
        $phoneNumber = $request->get('phone');

        // Debug logs
        error_log("ClickToCall: Initiating call");
        error_log("ClickToCall: Agent extension: " . $pbxExtension);
        error_log("ClickToCall: Target phone number: " . $phoneNumber);

        // $recordId = $request->get('record_id');
        $phone = '';

        $db = PearDatabase::getInstance();

        $recordId = $request->get('record');
        $recordModel = Vtiger_Record_Model::getInstanceById($recordId, 'Leads');
        $mobile = $recordModel->get('mobile'); // replace with your actual field name
        $phone  = $recordModel->get('phone');  // replace with your actual field name

        // Fallback logic
        $numberToCall = '';
        if (!empty($mobile)) {
            $numberToCall = $mobile;
        } elseif (!empty($phone)) {
            $numberToCall = $phone;
        } else {
            $response = new Vtiger_Response();
            $response->setError('No valid phone number available for this Lead.');
            $response->emit();
            return;
        }

        $vitelUsername = LEADS_VG_USERNAME;
        // Use dynamic URL from config
        $baseUrl = LEADS_EXTERNAL_CALL_ENDPOINT;
        $url = sprintf(
            '%s?fromnum=%s&tonum=%s&vitelusername=%s',
            $baseUrl,
            urlencode((string)$pbxExtension),
            urlencode((string)$numberToCall), 
            urlencode((string)$vitelUsername)
        );

        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        // No need for POST or JSON headers as it's a GET request with query parameters
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);

        $apiResponse = curl_exec($ch);
        $httpStatus = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if ($apiResponse === false) {
            $error = curl_error($ch);
            error_log("ClickToCall: cURL Error: $error");
        } else {
            error_log("ClickToCall: API Raw Response: " . $apiResponse);
        }

        curl_close($ch);

        $result = [
            'success' => true, 
            'message' => 'Call initiated',
            'extension' => $pbxExtension,
            'apiUrl' => $url,
            'api_response' => $apiResponse,
            'phone' => $numberToCall,'$error' => $error
        ];

        $response = new Vtiger_Response();
        $response->setResult($result);
        $response->emit();
    }
}
