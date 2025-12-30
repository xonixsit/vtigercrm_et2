/*+***********************************************************************************
 * The contents of this file are subject to the vtiger CRM Public License Version 1.0
 * ("License"); You may not use this file except in compliance with the License
 * The Original Code is:  vtiger CRM Open Source
 * The Initial Developer of the Original Code is vtiger.
 * Portions created by vtiger are Copyright (C) vtiger.
 * All Rights Reserved.
 *************************************************************************************/

Vtiger_Detail_Js("Leads_Detail_Js",{
	
	//cache will store the convert lead data(Model)
	cache : {},
	
	//Holds detail view instance
	detailCurrentInstance : false,
	
	/*
	 * function to trigger Convert Lead action
	 * @param: Convert Lead url, currentElement.
	 */
	convertLead : function(convertLeadUrl, buttonElement) {
		var instance = Leads_Detail_Js.detailCurrentInstance;
		//Initially clear the elements to overwtite earliear cache
		instance.convertLeadContainer = false;
		instance.convertLeadForm = false;
		instance.convertLeadModules = false;
		if(jQuery.isEmptyObject(Leads_Detail_Js.cache)) {
			AppConnector.request(convertLeadUrl).then(
				function(data) {
					if(data) {
						Leads_Detail_Js.cache = data;
						instance.displayConvertLeadModel(data, buttonElement);
					}
				},
				function(error,err){

				}
			);
		} else {
			instance.displayConvertLeadModel(Leads_Detail_Js.cache, buttonElement);
		}
	}
	
},{
	//Contains the convert lead form
	convertLeadForm : false,
	
	//contains the convert lead container
	convertLeadContainer : false,
	
	//contains all the checkbox elements of modules
	convertLeadModules : false,
	
	//constructor
	init : function() {
		this._super();
		Leads_Detail_Js.detailCurrentInstance = this;
	},
	
	/*
	 * function to disable the Convert Lead button
	 */
	disableConvertLeadButton : function(button) {
		jQuery(button).attr('disabled','disabled');
	},
	
	/*
	 * function to enable the Convert Lead button
	 */
	enableConvertLeadButton : function(button) {
		jQuery(button).removeAttr('disabled');
	},
	
	/*
	 * function to enable all the input and textarea elements
	 */
	removeDisableAttr : function(moduleBlock) {
		moduleBlock.find('input,textarea,select').removeAttr('disabled');
	},
	
	/*
	 * function to disable all the input and textarea elements
	 */
	addDisableAttr : function(moduleBlock) {
		moduleBlock.find('input,textarea,select').attr('disabled', 'disabled');
	},
	
	/*
	 * function to display the convert lead model
	 * @param: data used to show the model, currentElement.
	 */
	displayConvertLeadModel : function(data, buttonElement) {
		var instance = this;
		var errorElement = jQuery(data).find('#convertLeadError');
		if(errorElement.length != '0') {
			var errorMsg = errorElement.val();
			var errorTitle = jQuery(data).find('#convertLeadErrorTitle').val();
			var params = {
				title: errorTitle,
				text: errorMsg,
				addclass: "convertLeadNotify",
				width: '35%',
				pnotify_after_open: function(){
					instance.disableConvertLeadButton(buttonElement);
				},
				pnotify_after_close: function(){
					instance.enableConvertLeadButton(buttonElement);
				}
			}
			Vtiger_Helper_Js.showPnotify(params);
		} else {
			var callBackFunction = function(data){
				var editViewObj = Vtiger_Edit_Js.getInstance();
				jQuery(data).find('.fieldInfo').collapse({
					'parent': '#leadAccordion',
					'toggle' : false
				});
				app.showScrollBar(jQuery(data).find('#leadAccordion'), {'height':'350px'});
				editViewObj.registerBasicEvents(data);
				var checkBoxElements = instance.getConvertLeadModules();
				jQuery.each(checkBoxElements, function(index, element){
					instance.checkingModuleSelection(element);
				});
				instance.registerForReferenceField();
				instance.registerForDisableCheckEvent();
				instance.registerConvertLeadEvents();
				instance.getConvertLeadForm().validationEngine(app.validationEngineOptions);
				instance.registerConvertLeadSubmit();
			}
			app.showModalWindow(data,function(data){
				if(typeof callBackFunction == 'function'){
					callBackFunction(data);
				}
			},{
				'text-align' : 'left'
			});
		}
	},
	
	/*
	 * function to check which module is selected 
	 * to disable or enable all the elements with in the block
	 */
	checkingModuleSelection : function(element) {
		var instance = this;
		var module = jQuery(element).val();
		var moduleBlock = jQuery(element).closest('.accordion-group').find('#'+module+'_FieldInfo');
		if(jQuery(element).is(':checked')) {
			instance.removeDisableAttr(moduleBlock);
		} else {
			instance.addDisableAttr(moduleBlock);
		}
	},

	registerForReferenceField : function() {
		var container = this.getConvertLeadContainer();
		var referenceField = jQuery('.reference', container);
		if(referenceField.length > 0) {
			jQuery('#AccountsModule').attr('readonly', 'readonly');
		}
	},
	registerForDisableCheckEvent : function() {
		var instance = this;
		var container = this.getConvertLeadContainer();
		var referenceField = jQuery('.reference', container);
		var oppAccMandatory = jQuery('#oppAccMandatory').val();
		var oppConMandatory = jQuery('#oppConMandatory').val();
		var conAccMandatory = jQuery('#conAccMandatory').val();
		
		jQuery('#PotentialsModule').on('click',function(){
			if((jQuery('#PotentialsModule').is(':checked')) && oppAccMandatory) {
				jQuery('#AccountsModule').attr({'disabled':'disabled','checked':'checked'});
			}else if(!conAccMandatory || !jQuery('#ContactsModule').is(':checked')) {
				jQuery('#AccountsModule').removeAttr('disabled');
			}
			if((jQuery('#PotentialsModule').is(':checked')) && oppConMandatory) {
				jQuery('#ContactsModule').attr({'disabled':'disabled','checked':'checked'});
			}else {
				jQuery('#ContactsModule').removeAttr('disabled');
			} 
		});
		jQuery('#ContactsModule').on('click',function(){
			if((jQuery('#ContactsModule').is(':checked')) && conAccMandatory) {
				jQuery('#AccountsModule').attr({'disabled':'disabled','checked':'checked'});
			}else if(!oppAccMandatory || !jQuery('#PotentialsModule').is(':checked')) {
				jQuery('#AccountsModule').removeAttr('disabled');
			} 
		});
	},

	/*
	 * function to register Convert Lead Events
	 */
	registerConvertLeadEvents : function() {
		var container = this.getConvertLeadContainer();
		var instance = this;
		
		//Trigger Event to change the icon while shown and hidden the accordion body 
		container.on('hidden', '.accordion-body', function(e){
			var currentTarget = jQuery(e.currentTarget);
			currentTarget.closest('.convertLeadModules').find('.iconArrow').removeClass('icon-chevron-up').addClass('icon-chevron-down');
		}).on('shown', '.accordion-body', function(e){
			var currentTarget = jQuery(e.currentTarget);
			currentTarget.closest('.convertLeadModules').find('.iconArrow').removeClass('icon-chevron-down').addClass('icon-chevron-up');
		});
		
		//Trigger Event on click of Transfer related records modules
		container.on('click', '.transferModule', function(e){
			var currentTarget = jQuery(e.currentTarget);
			var module = currentTarget.val();
			var moduleBlock = jQuery('#'+module+'_FieldInfo');
			if(currentTarget.is(':checked')) {
				jQuery('#'+module+'Module').attr('checked','checked');
				moduleBlock.collapse('show');
				instance.removeDisableAttr(moduleBlock);
			}
		});
		
		//Trigger Event on click of the Modules selection to convert the lead 
		container.on('click','.convertLeadModuleSelection', function(e){
			var currentTarget = jQuery(e.currentTarget);
			var currentModuleName = currentTarget.val();
			var moduleBlock = currentTarget.closest('.accordion-group').find('#'+currentModuleName+'_FieldInfo');
			var currentTransferModuleElement = jQuery('#transfer'+currentModuleName);
			var otherTransferModuleElement = jQuery('input[name="transferModule"]').not(currentTransferModuleElement);
			var otherTransferModuleValue = jQuery(otherTransferModuleElement).val();
			var otherModuleElement = jQuery('#'+otherTransferModuleValue+'Module');
			
			if(currentTarget.is(':checked')) {
				moduleBlock.collapse('show');
				instance.removeDisableAttr(moduleBlock);
				if(!otherModuleElement.is(':checked')) {
					jQuery(currentTransferModuleElement).attr('checked', 'checked');
				}
			} else {
				moduleBlock.collapse('hide');
				instance.addDisableAttr(moduleBlock);
				jQuery(currentTransferModuleElement).removeAttr('checked');
				if(otherModuleElement.is(':checked')) {
					jQuery(otherTransferModuleElement).attr('checked','checked');
				}
			}
			e.stopImmediatePropagation();
		});
	},
	
	/*
	 * function to register Convert Lead Submit Event
	 */
	registerConvertLeadSubmit : function() {
		var thisInstance = this;
		var formElement = this.getConvertLeadForm();
		
		formElement.on('jqv.form.validating', function(e){
			var jQv = jQuery(e.currentTarget).data('jqv');
			//Remove the earlier validated fields from history so that it wont count disabled fields 
			jQv.InvalidFields = [];
		});
		
		//Convert Lead Form Submission
		formElement.on('submit',function(e) {
			var convertLeadModuleElements = thisInstance.getConvertLeadModules();
			var moduleArray = [];
			var contactModel = formElement.find('#ContactsModule');
			var accountModel = formElement.find('#AccountsModule');
			
			//If the validation fails in the hidden Block, we should show that Block with error.
			var invalidFields = formElement.data('jqv').InvalidFields;
			if(invalidFields.length > 0) {
				var fieldElement = invalidFields[0];
				var moduleBlock = jQuery(fieldElement).closest('div.accordion-body');
				moduleBlock.collapse('show');
				e.preventDefault();
				return;
			}
			
			jQuery.each(convertLeadModuleElements, function(index, element) {
				if(jQuery(element).is(':checked')) {
					moduleArray.push(jQuery(element).val());
				}
			});
			formElement.find('input[name="modules"]').val(JSON.stringify(moduleArray));
			
			var contactElement = contactModel.length;
			var organizationElement = accountModel.length;
			
			if(contactElement != '0' && organizationElement != '0') {
				if(jQuery.inArray('Accounts',moduleArray) == -1 && jQuery.inArray('Contacts',moduleArray) == -1) {
					alert(app.vtranslate('JS_SELECT_ORGANIZATION_OR_CONTACT_TO_CONVERT_LEAD'));
					e.preventDefault();
				} 
			} else if(organizationElement != '0') {
				if(jQuery.inArray('Accounts',moduleArray) == -1) {
					alert(app.vtranslate('JS_SELECT_ORGANIZATION'));
					e.preventDefault();
				}
			} else if(contactElement != '0') {
				if(jQuery.inArray('Contacts',moduleArray) == -1) {
					alert(app.vtranslate('JS_SELECT_CONTACTS'));
					e.preventDefault();
				}
			}
		});
	},
	
	/*
	 * function to get all the checkboxes which are representing the modules selection
	 */
	getConvertLeadModules : function() {
		var container = this.getConvertLeadContainer();
		if(this.convertLeadModules == false) {
			this.convertLeadModules = jQuery('.convertLeadModuleSelection', container);
		}
		return this.convertLeadModules;
	},
	
	/*
	 * function to get Convert Lead Form
	 */
	getConvertLeadForm : function() {
		if(this.convertLeadForm == false) {
			this.convertLeadForm = jQuery('#convertLeadForm');
		}
		return this.convertLeadForm;
	},
	
	/*
	 * function to get Convert Lead Container
	 */
	getConvertLeadContainer : function() {
		if(this.convertLeadContainer == false) {
			this.convertLeadContainer = jQuery('#leadAccordion');
		}
		return this.convertLeadContainer;
	} ,
    
    updateConvertLeadvalue : function() {
		var thisInstance = Vtiger_Detail_Js.getInstance();
		var detailContentsHolder = thisInstance.getContentHolder();
                detailContentsHolder.on(thisInstance.fieldUpdatedEvent,"input,select",function(e, params){
                        var elem = jQuery(e.currentTarget);
                        var fieldName = elem.attr("name");
                        var ajaxnewValue = params.new;
                        
                        if(!(jQuery.isEmptyObject(Leads_Detail_Js.cache))){
                            var sampleCache = jQuery(Leads_Detail_Js.cache);
                            var contextElem = sampleCache.find('[name="'+fieldName+'"]');
                           
                                            if(elem.is("select")) {
                                             var oldvalue= contextElem.val();
                                             contextElem.find('option[value="'+oldvalue+'"]').removeAttr("selected");
                                             contextElem.find('option[value="'+ ajaxnewValue +'"]').attr("selected","selected");

                                             contextElem.trigger("liszt:updated");

                                            }
                                          else{
                                              contextElem.attr("value",ajaxnewValue);
                                              }
                           
                            Leads_Detail_Js.cache = sampleCache;
                     }
		});
                        
	},

	registerPhoneClick : function() {
		var container = this.getContentHolder();
		var thisInstance = this;
		container.on('click', 'span.value[data-field-type="phone"], a.phoneField', function(e) {
			e.preventDefault();
			e.stopPropagation();
			var number = jQuery(this).text().trim();
			if (!number) {
				return;
			}
			var recordId = (typeof app !== 'undefined' && app.getRecordId) ? app.getRecordId() : (jQuery('input[name="record"]').val() || app.getUrlVar && app.getUrlVar('record'));

			var notifyParams = {
				text: app.vtranslate ? app.vtranslate('JS_CALL_INITIATED') : 'Initiating call...',
				type: 'info',
				addclass: 'vt-call-initiate',
				hide: true
			};
			Vtiger_Helper_Js.showPnotify(notifyParams);

			var params = {
				module: 'Leads',
				action: 'TriggerCall',
				phone: number,
				record: recordId
			};

			AppConnector.request(params).then(function(response){
				var msg = (response && response.result && (response.result.message || response.result.msg)) || 'Call initiated';
				Vtiger_Helper_Js.showPnotify({
					text: msg,
					type: 'info',
					addclass: 'vt-call-success',
					hide: true
				});
			}, function(error){
				var err = (error && (error.message || error.error || error.responseText)) || 'Failed to initiate call';
				Vtiger_Helper_Js.showPnotify({
					text: err,
					type: 'error',
					addclass: 'vt-call-error',
					hide: false
				});
			});
		});
	},

    
    // New function to mask sensitive data (phone numbers and emails) in detail view
    maskSensitiveData: function() {
        var container = this.getContentHolder();
        var userDept = jQuery.trim(jQuery('#currentUserDepartment').val() || '');
        var userRoleName = jQuery.trim(jQuery('#currentUserRoleName').val() || '');
        var maskingConfig = JSON.parse(jQuery('#maskingConfig').val() || '{}');

        console.log('Detail masking - User dept:', userDept);
        console.log('Detail masking - User role:', userRoleName);
        console.log('Detail masking - Config:', maskingConfig);
        console.log('Detail masking - All data-field-type values:', container.find('span.value').map(function() { return jQuery(this).data('field-type'); }).get());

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

        console.log('Detail masking - Should mask:', shouldMask);

        // Mask Phone Numbers in main detail view
        var phoneElements = container.find('span.value[data-field-type="phone"]');
        console.log('Detail masking - Found phone elements:', phoneElements.length);
        phoneElements.each(function() {
            var $displaySpan = jQuery(this);
            if ($displaySpan.data('masked')) { return; }
            var phoneNumber = $displaySpan.text().trim();
            console.log('Detail masking - Phone element text:', phoneNumber);

            if (phoneNumber && phoneNumber.length > 4) {
                var displayText = (maskingConfig.phone_masking && maskingConfig.phone_masking.display_text) || 'Click To Call';
                console.log('Detail masking - Masking phone with:', displayText);
                $displaySpan.text(displayText);
                $displaySpan.data('masked', true);
            }
        });

        // Mask Email Addresses in main detail view
        var emailElements = container.find('a.emailField');
        console.log('Detail masking - Found email elements:', emailElements.length);
        emailElements.each(function() {
            var $link = jQuery(this);
            if ($link.data('masked')) { return; }
            var email = $link.text().trim();
            console.log('Detail masking - Email element text:', email);

            if (email && email.indexOf('@') !== -1) {
                var displayText = (maskingConfig.email_masking && maskingConfig.email_masking.display_text) || 'Send Mail';
                console.log('Detail masking - Masking email with:', displayText);
                $link.attr('href', 'javascript:void(0);');
                $link.removeAttr('data-email');
                $link.text(displayText);
                $link.data('masked', true);
            }
        });
    },

    registerEvents : function(){
        this._super();
        this.updateConvertLeadvalue();
        this.registerPhoneClick();
        var thisInstance = this;
        // Call the masking function immediately and with delay
        thisInstance.maskSensitiveData();
        setTimeout(function(){
            thisInstance.maskSensitiveData();
        }, 1000);
        // Also observe for dynamically added content
        thisInstance.observeContentChanges();
    },

    registerMaskedEmailClick: function() {
        var container = this.getContentHolder();
        var thisInstance = this;
        container.on('click', 'a.emailField', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var $link = jQuery(this);
            var recordId = app.getRecordId ? app.getRecordId() : jQuery('input[name="record"]').val();
            if (recordId) {
                Vtiger_Helper_Js.getInternalMailer(recordId, 'email', 'Leads');
            }
            return false;
        });
    },

    observeContentChanges: function() {
        var thisInstance = this;
        var container = this.getContentHolder();
        if (window.MutationObserver) {
            var observer = new MutationObserver(function(mutations) {
                for (var i = 0; i < mutations.length; i++) {
                    var mutation = mutations[i];
                    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                        // Check if any added nodes contain email fields
                        var hasEmailFields = false;
                        for (var j = 0; j < mutation.addedNodes.length; j++) {
                            var node = mutation.addedNodes[j];
                            if (node.nodeType === 1) { // Element node
                                if (jQuery(node).find('a.emailField').length > 0 || jQuery(node).is('a.emailField')) {
                                    hasEmailFields = true;
                                    break;
                                }
                            }
                        }
                        if (hasEmailFields) {
                            setTimeout(function(){
                                thisInstance.maskSensitiveData();
                            }, 100);
                        }
                    }
                }
            });
            observer.observe(container[0], {
                childList: true,
                subtree: true
            });
        }
    },

	
});