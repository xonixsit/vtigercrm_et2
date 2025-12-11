Vtiger_List_Js("Leads_List_Js",{}, {
    registerVGClick2Call: function() {
        var container = this.getListViewContentContainer();
        // var thisInstance = this;
        container.off('click', '.js-vg-click2call');
        container.on('click', '.js-vg-click2call', function(e){
            e.stopPropagation();
            e.preventDefault();
            var btn = jQuery(e.currentTarget);
            var number =  '0'+btn.data('number');
            var recordId = btn.data('record');
            if(!number){
                Vtiger_Helper_Js.showPnotify({text: app.vtranslate('JS_PLEASE_SELECT_ONE_RECORD')});
                return;
            }
            var params = {
                module: 'Leads',
                action: 'TriggerCall',
                phone: number,
                record: recordId
            };
            // show progress before request
            var progress = jQuery.progressIndicator();
            if(window.console){ console.log('TriggerCall request params', params); }
            AppConnector.request(params).then(function(data){
                if(window.console){
                    console.log('TriggerCall response (data only)', data);
                    try { console.log('TriggerCall response (arguments)', arguments); } catch (e) {}
                }
                progress.progressIndicator({'mode':'hide'});
                if(data && data.success){
                    var msg = (data.result && data.result.message) ? data.result.message : app.vtranslate('JS_CALL_INITIATED');
                    Vtiger_Helper_Js.showMessage({text: msg});
                } else if(data && data.error){
                    Vtiger_Helper_Js.showPnotify({text: data.error.message || 'Error'});
                } else {
                    Vtiger_Helper_Js.showPnotify({text: 'Unexpected response'});
                }
            }, function(xhr){
                if(window.console){ console.error('TriggerCall xhr error', xhr); }
                progress.progressIndicator({'mode':'hide'});
                var message = (xhr && xhr.responseText) ? xhr.responseText : app.vtranslate('JS_INTERNAL_ERROR');
                Vtiger_Helper_Js.showPnotify({text: message});
            });
        });
        // Prevent row navigation when clicking the call button wrapper
        container.off('click', '.lv-call-btn');
        container.on('click', '.lv-call-btn', function(e){
            e.stopPropagation();
        });
    },

	// New function to mask phone numbers and add call button
	maskPhoneNumbers: function() {
		var container = this.getListViewContentContainer();
		var userDept = jQuery.trim(jQuery('#currentUserDepartment').val() || '');
		var maskingConfig = JSON.parse(jQuery('#maskingConfig').val() || '{}');
		
		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var shouldMask = !unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});
		
		if (!shouldMask || !maskingConfig.phone_masking || !maskingConfig.phone_masking.enabled) { return; }
		
		container.find('[data-field-type="phone"]').each(function() {
			var $cell = jQuery(this);
			if ($cell.data('masked')) { return; }
			var $existingCallLink = $cell.find('a.js-vg-click2call');
			var originalNumber = $existingCallLink.length ? $existingCallLink.first().data('number') : jQuery.trim($cell.clone().children().remove().end().text());
			if (!originalNumber) { return; }
			var originalStr = '' + originalNumber;
			if (originalStr.length <= 4) { return; }
			
			// Use config values for masking
			var maskPattern = maskingConfig.phone_masking.mask_pattern || '****';
			var showLastDigits = maskingConfig.phone_masking.show_last_digits || 4;
			var displayText = maskingConfig.phone_masking.display_text || 'Click To Call';
			
			var maskedNumber = maskPattern + originalStr.slice(-showLastDigits);
			var recordId = $cell.closest('tr.listViewEntries').data('id');
			var $callBtn = $existingCallLink.length ? $existingCallLink.first() : jQuery('<a href="javascript:void(0);" class="js-vg-click2call" />');
			$callBtn.attr('data-number', originalStr);
			if (recordId) { $callBtn.attr('data-record', recordId); }
			$callBtn.text(displayText);
			var $btnWrap = jQuery('<span class="lv-call-btn" style="display:inline-block;" />');
			$btnWrap.append($callBtn);
			$cell.empty().append($btnWrap);
			$cell.data('masked', true);
		});
	},

	// New function to mask emails
	maskEmails: function() {
		var container = this.getListViewContentContainer();
		var userDept = jQuery.trim(jQuery('#currentUserDepartment').val() || '');
		var maskingConfig = JSON.parse(jQuery('#maskingConfig').val() || '{}');
		
		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var shouldMask = !unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});
		
		if (!shouldMask || !maskingConfig.email_masking || !maskingConfig.email_masking.enabled) { return; }
		
		container.find('[data-field-type="email"]').each(function() {
			var $cell = jQuery(this);
			if ($cell.data('masked')) { return; }
			var $link = $cell.find('a.emailField, a[href^="mailto:"]');
			var originalEmail;
			if ($link.length) {
				originalEmail = $link.first().attr('href').replace('mailto:', '');
			} else {
				originalEmail = jQuery.trim($cell.text());
			}
			if (!originalEmail || originalEmail.indexOf('@') === -1) { return; }
			// Create or update link to show configured text with original mailto
			var displayText = maskingConfig.email_masking.display_text || 'Send Mail';
			var subject = maskingConfig.email_masking.subject || '';
			var body = maskingConfig.email_masking.body || '';
			var cc = maskingConfig.email_masking.cc || '';
			var bcc = maskingConfig.email_masking.bcc || '';
			var params = [];
			if (subject) params.push('subject=' + encodeURIComponent(subject));
			if (body) params.push('body=' + encodeURIComponent(body));
			if (cc) params.push('cc=' + encodeURIComponent(cc));
			if (bcc) params.push('bcc=' + encodeURIComponent(bcc));
			var href = 'mailto:' + encodeURIComponent(originalEmail) + (params.length ? ('?' + params.join('&')) : '');
			var $mailLink = $link.length ? $link.first() : jQuery('<a class="emailField" />');
			$mailLink.attr('href', href);
			$mailLink.text(displayText);
			$cell.empty().append($mailLink);
			$cell.data('masked', true);
		});
	},

    registerEvents: function(){
        this._super();
        this.registerVGClick2Call();
        this.maskPhoneNumbers(); // Call the masking function on load
		this.maskEmails(); // Mask emails on load
    }
});