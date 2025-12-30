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
		var userRoleName = jQuery.trim(jQuery('#currentUserRoleName').val() || '');
		var maskingConfig = JSON.parse(jQuery('#maskingConfig').val() || '{}');
		
		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var isDeptUnmasked = unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});

		// Check if user's role is in unmasked roles
		var unmaskedRoles = maskingConfig.unmasked_roles || [];
		var isRoleUnmasked = unmaskedRoles.some(function(role) {
			return role.toLowerCase() === userRoleName.toLowerCase();
		});

		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var isDeptUnmasked = unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});

		// Check if user's role is in unmasked roles
		var unmaskedRoles = maskingConfig.unmasked_roles || [];
		var isRoleUnmasked = unmaskedRoles.some(function(role) {
			return role.toLowerCase() === userRoleName.toLowerCase();
		});

		var shouldMask = !(isDeptUnmasked || isRoleUnmasked);
		
		if (!maskingConfig.phone_masking || !maskingConfig.phone_masking.enabled) { return; }
		
		container.find('[data-field-type="phone"]').each(function() {
			var $cell = jQuery(this);
			if ($cell.data('masked')) { return; }
			var $existingCallLink = $cell.find('a.js-vg-click2call');
			var originalNumber = $existingCallLink.length ? $existingCallLink.first().data('number') : jQuery.trim($cell.clone().children().remove().end().text());
			if (!originalNumber) { return; }
			var originalStr = '' + originalNumber;
			if (originalStr.length <= 4) { return; }
			
			if (shouldMask) {
				// Unauthorized users: show masked phone
				var displayText = (maskingConfig.phone_masking && maskingConfig.phone_masking.display_text) || 'Click To Call';
				var recordId = $cell.closest('tr.listViewEntries').data('id');
				var $callBtn = $existingCallLink.length ? $existingCallLink.first() : jQuery('<a href="javascript:void(0);" class="js-vg-click2call" />');
				$callBtn.attr('data-number', originalStr);
				if (recordId) { $callBtn.attr('data-record', recordId); }
				$callBtn.text(displayText);
				var $btnWrap = jQuery('<span class="lv-call-btn" style="display:inline-block;" />');
				$btnWrap.append($callBtn);
				$cell.empty().append($btnWrap);
				$cell.data('masked', true);
			} else {
				// Authorized users: show masked phone with show/hide toggle
				var recordId = $cell.closest('tr.listViewEntries').data('id');
				var displayText = (maskingConfig.phone_masking && maskingConfig.phone_masking.display_text) || 'Click To Call';
				var $callLink = $existingCallLink.length ? $existingCallLink.first() : jQuery('<a href="javascript:void(0);" class="js-vg-click2call" />');
				$callLink.attr('data-number', originalStr);
				if (recordId) { $callLink.attr('data-record', recordId); }
				$callLink.text(displayText);

				var $eyeIcon = jQuery('<button class="fa fa-eye" style="cursor:pointer; margin-left: 5px; display:none;">Hide</button>');
				var $hideIcon = jQuery('<button class="fa fa-eye-slash" style="cursor:pointer; margin-left: 5px;">Show</button>');

				$eyeIcon.on('click', function(e) {
					e.stopPropagation();
					$callLink.text(displayText);
					$eyeIcon.hide();
					$hideIcon.show();
				});

				$hideIcon.on('click', function(e) {
					e.stopPropagation();
					$callLink.text(originalStr);
					$hideIcon.hide();
					$eyeIcon.show();
				});

				var $btnWrap = jQuery('<span class="lv-call-btn" style="display:inline-block;" />');
				$btnWrap.append($callLink).append($eyeIcon).append($hideIcon);
				$cell.empty().append($btnWrap);
				$cell.data('masked', true);
			}
		});
	},

	// New function to mask emails
	maskEmails: function() {
		var container = this.getListViewContentContainer();
		var userDept = jQuery.trim(jQuery('#currentUserDepartment').val() || '');
		var userRoleName = jQuery.trim(jQuery('#currentUserRoleName').val() || '');
		var maskingConfig = JSON.parse(jQuery('#maskingConfig').val() || '{}');

		console.log('List Email Masking - User dept:', userDept);
		console.log('List Email Masking - User role:', userRoleName);
		console.log('List Email Masking - Config:', maskingConfig);

		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var isDeptUnmasked = unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});

		// Check if user's role is in unmasked roles
		var unmaskedRoles = maskingConfig.unmasked_roles || [];
		var isRoleUnmasked = unmaskedRoles.some(function(role) {
			return role.toLowerCase() === userRoleName.toLowerCase();
		});

		// Check if user's department is in unmasked departments
		var unmaskedDepts = maskingConfig.unmasked_departments || [];
		var isDeptUnmasked = unmaskedDepts.some(function(dept) {
			return dept.toLowerCase() === userDept.toLowerCase();
		});

		// Check if user's role is in unmasked roles
		var unmaskedRoles = maskingConfig.unmasked_roles || [];
		var isRoleUnmasked = unmaskedRoles.some(function(role) {
			return role.toLowerCase() === userRoleName.toLowerCase();
		});

		var shouldMask = !(isDeptUnmasked || isRoleUnmasked);

		console.log('List Email Masking - Should mask:', shouldMask);

		if (!maskingConfig.email_masking || !maskingConfig.email_masking.enabled) {
			console.log('List Email Masking - Email masking disabled');
			return;
		}

		container.find('td').each(function() {
			var $cell = jQuery(this);
			if ($cell.data('masked')) { return; }

			console.log('List Email Masking - Checking cell:', $cell.text().trim());

			var $link = $cell.find('a.emailField, a[href^="mailto:"]');
			var originalEmail = '';
			if ($link.length) {
				console.log('List Email Masking - Found link:', $link.length, 'HTML:', $link.html());
				var href = $link.first().attr('href');
				if (href && href.indexOf('mailto:') === 0) {
					originalEmail = href.replace('mailto:', '');
				} else {
					originalEmail = $link.first().text();
				}
			} else {
				var cellText = jQuery.trim($cell.text());
				if (cellText.indexOf('@') !== -1 && cellText.indexOf(' ') === -1) {
					originalEmail = cellText;
				}
			}

			console.log('List Email Masking - Original email:', originalEmail);

			if (!originalEmail) { return; }

			if (shouldMask) {
				// Unauthorized users: show masked email
				var displayText = (maskingConfig.email_masking && maskingConfig.email_masking.display_text) || 'Send Mail';
				var recordId = $cell.closest('tr.listViewEntries').data('id');
				console.log('List Email Masking - Masking email for record:', recordId);
				var $mailLink = $link.length ? $link.first() : jQuery('<a class="emailField" />');
				$mailLink.removeAttr('href');
				$mailLink.removeAttr('data-email');
				$mailLink.removeAttr('onclick');
				$mailLink.text(displayText);
				$cell.empty().append($mailLink);
				$cell.data('masked', true);
			} else {
				// Authorized users: show masked email with show/hide toggle
				var recordId = $cell.closest('tr.listViewEntries').data('id');
				console.log('List Email Masking - Showing email with toggle for record:', recordId);
				var displayText = (maskingConfig.email_masking && maskingConfig.email_masking.display_text) || 'Send Mail';
				var $mailLink = $link.length ? $link.first() : jQuery('<a class="emailField" />');
				$mailLink.removeAttr('href');
				$mailLink.removeAttr('onclick');
				$mailLink.text(displayText);

				var $eyeIcon = jQuery('<button class="fa fa-eye" style="cursor:pointer; margin-left: 5px; display:none;">Hide</button>');
				var $hideIcon = jQuery('<button class="fa fa-eye-slash" style="cursor:pointer; margin-left: 5px;">Show</button>');

				$eyeIcon.on('click', function(e) {
					e.stopPropagation();
					$mailLink.text(displayText);
					$eyeIcon.hide();
					$hideIcon.show();
				});

				$hideIcon.on('click', function(e) {
					e.stopPropagation();
					$mailLink.text(originalEmail);
					$hideIcon.hide();
					$eyeIcon.show();
				});

				$cell.empty().append($mailLink).append($eyeIcon).append($hideIcon);
				$cell.data('masked', true);
			}
		});
	},

    getListViewRecords: function(urlParams) {
        var aDeferred = jQuery.Deferred();
        if(typeof urlParams == 'undefined') {
            urlParams = {};
        }

        var thisInstance = this;
        var loadingMessage = jQuery('.listViewLoadingMsg').text();
        var progressIndicatorElement = jQuery.progressIndicator({
            'message' : loadingMessage,
            'position' : 'html',
            'blockInfo' : {
                'enabled' : true
            }
        });

        var defaultParams = this.getDefaultParams();
        var urlParams = jQuery.extend(defaultParams, urlParams);
        AppConnector.requestPjax(urlParams).then(
            function(data){
                progressIndicatorElement.progressIndicator({
                    'mode' : 'hide'
                })
                var listViewContentsContainer = jQuery('#listViewContents')
                listViewContentsContainer.html(data);
                app.showSelect2ElementView(listViewContentsContainer.find('select.select2'));
                app.changeSelectElementView(listViewContentsContainer);
                thisInstance.registerTimeListSearch(listViewContentsContainer);

                thisInstance.registerDateListSearch(listViewContentsContainer);
                thisInstance.maskPhoneNumbers(); // Reapply masking after content load
                thisInstance.maskEmails(); // Reapply email masking after content load
                thisInstance.calculatePages().then(function(data){
                    //thisInstance.triggerDisplayTypeEvent();
                    Vtiger_Helper_Js.showHorizontalTopScrollBar();

                    var selectedIds = thisInstance.readSelectedIds();
                    if(selectedIds != ''){
                        if(selectedIds == 'all'){
                            jQuery('.listViewEntriesCheckBox').each( function(index,element) {
                                jQuery(this).attr('checked', true).closest('tr').addClass('highlightBackgroundColor');
                            });
                            jQuery('#deSelectAllMsgDiv').show();
                            var excludedIds = thisInstance.readExcludedIds();
                            if(excludedIds != ''){
                                jQuery('#listViewEntriesMainCheckBox').attr('checked',false);
                                jQuery('.listViewEntriesCheckBox').each( function(index,element) {
                                    if(jQuery.inArray(jQuery(element).val(),excludedIds) != -1){
                                        jQuery(element).attr('checked', false).closest('tr').removeClass('highlightBackgroundColor');
                                    }
                                });
                            }
                        } else {
                            jQuery('.listViewEntriesCheckBox').each( function(index,element) {
                                if(jQuery.inArray(jQuery(element).val(),selectedIds) != -1){
                                    jQuery(this).attr('checked', true).closest('tr').addClass('highlightBackgroundColor');
                                }
                            });
                        }
                        thisInstance.checkSelectAll();
                    }
                    aDeferred.resolve(data);

                    // Let listeners know about page state change.
                    app.notifyPostAjaxReady();
                });
            },

            function(textStatus, errorThrown){
                aDeferred.reject(textStatus, errorThrown);
            }
        );
        return aDeferred.promise();
    },

    registerEvents: function(){
        this._super();
        this.registerVGClick2Call();
        this.maskPhoneNumbers(); // Call the masking function on load
        this.maskEmails(); // Mask emails on load
        this.registerMaskedEmailClick();
    },

    registerMaskedEmailClick: function() {
        var container = this.getListViewContentContainer();
        var thisInstance = this;
        container.on('click', 'a.emailField', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var $link = jQuery(this);
            var recordId = $link.closest('tr.listViewEntries').data('id');
            if (recordId) {
                Vtiger_Helper_Js.getInternalMailer(recordId, 'email', 'Leads');
            }
            return false;
        });
    }
});