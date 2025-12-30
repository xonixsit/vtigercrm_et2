/*+***********************************************************************************
 * The contents of this file are subject to the vtiger CRM Public License Version 1.0
 * ("License"); You may not use this file except in compliance with the License
 * The Original Code is:  vtiger CRM Open Source
 * The Initial Developer of the Original Code is vtiger.
 * Portions created by vtiger are Copyright (C) vtiger.
 * All Rights Reserved.
 *************************************************************************************/
Vtiger_Edit_Js("Leads_Edit_Js",{},{

    // Function to mask sensitive data (phone numbers and emails) in edit view
    maskSensitiveData: function() {
        var container = this.getForm();

        // Mask Phone Numbers in edit view
        container.find('td.fieldLabel:contains("Primary Phone")').each(function() {
            var $fieldLabel = jQuery(this);
            var $fieldValue = $fieldLabel.next('td.fieldValue');
            var $inputField = $fieldValue.find('input[type="text"]');

            if ($inputField.length > 0) {
                var phoneNumber = $inputField.val().trim();
                if (phoneNumber && phoneNumber.length > 4) {
                    var maskedNumber = '****' + phoneNumber.slice(-4);
                    $inputField.val(maskedNumber);
                }
            }
        });

        // Mask Email Addresses in edit view
        container.find('td.fieldLabel:contains("Primary Email")').each(function() {
            var $fieldLabel = jQuery(this);
            var $fieldValue = $fieldLabel.next('td.fieldValue');
            var $inputField = $fieldValue.find('input[type="email"], input[type="text"]');

            if ($inputField.length > 0) {
                var email = $inputField.val().trim();
                if (email) {
                    var atIndex = email.indexOf('@');
                    if (atIndex > 0) {
                        var domain = email.substring(atIndex);
                        var maskedEmail = '****' + domain;
                        $inputField.val(maskedEmail);
                    }
                }
            }
        });
    },

    registerEvents: function(){
        this._super();
        this.maskSensitiveData(); // Call the masking function on load for edit view
    }
});