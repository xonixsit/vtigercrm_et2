<?php
// --- Leads External Call Integration (VitelGlobal) ---
if (!defined('LEADS_EXTERNAL_CALL_ENDPOINT')) {
    define('LEADS_EXTERNAL_CALL_ENDPOINT', 'https://billing.vitelglobal.com/clicktocall/index.php');
}
if (!defined('LEADS_EXTERNAL_CALL_METHOD')) {
    define('LEADS_EXTERNAL_CALL_METHOD', 'GET');
}
if (!defined('LEADS_VG_USERNAME')) {
    define('LEADS_VG_USERNAME', 'Xonobics');
}
if (!defined('LEADS_VG_PASSWORD')) {
    define('LEADS_VG_PASSWORD', 'ExXQRhDm6HaT');
}
if (!defined('LEADS_VG_LINE')) {
    define('LEADS_VG_LINE', '203');
}
if (!defined('LEADS_EXTERNAL_CALL_TIMEOUT')) {
    define('LEADS_EXTERNAL_CALL_TIMEOUT', 15);
}
define('LEADS_EXTERNAL_CALL_AUTH', 'Bearer YOUR_TOKEN_HERE');

define('LEADS_EXTERNAL_CALL_HEADERS', '{"Authorization":"Bearer YOUR_TOKEN_HERE","Content-Type":"application/json"}');
// --- End Leads External Call Integration ---

// --- Data Masking Configuration ---
$MASKING_CONFIG = array(
    // Departments that can see unmasked phone numbers and emails
    'unmasked_departments' => array(
        'Billing Head',
        'Data Manager',
        'Ass data manager',
        'Vice President'
    ),
    'unmasked_roles' => array(
        'Billing Head',
        'Data Manager',
        'Ass data manager',
        'Vice President'
    ),
    // Masking settings
    'phone_masking' => array(
        'enabled' => true,
        'mask_pattern' => '****', // What to show instead of first digits
        'show_last_digits' => 4,  // How many last digits to show
        'display_text' => 'Click To Call' // Text to show instead of masked number
    ),
    
    'email_masking' => array(
        'enabled' => true,
        'display_text' => 'Send Mail', // Text to show instead of email
        'subject' => 'Hello from CRM',
        'body' => "Hi,\n\nThis is a sample email from CRM.\n\nRegards,\nTeam",
        'cc' => '',
        'bcc' => ''
    )
);