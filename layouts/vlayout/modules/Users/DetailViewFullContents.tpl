{*<!--
/*********************************************************************************
** The contents of this file are subject to the vtiger CRM Public License Version 1.0
 * ("License"); You may not use this file except in compliance with the License
 * The Original Code is:  vtiger CRM Open Source
 * The Initial Developer of the Original Code is vtiger.
 * Portions created by vtiger are Copyright (C) vtiger.
 * All Rights Reserved.
*
 ********************************************************************************/
-->*}
{strip}
	{assign var=WIDTHTYPE value=$USER_MODEL->get('rowheight')}
	{include file='DetailViewBlockView.tpl'|@vtemplate_path:$MODULE_NAME RECORD_STRUCTURE=$RECORD_STRUCTURE MODULE_NAME=$MODULE_NAME}
	{* Tag Cloud block starts *}
	<table class="table table-bordered equalSplit detailview-table">
		<thead>
			<tr>
				<th class="blockHeader" colspan="4">
					{vtranslate('LBL_TAG_CLOUD_DISPLAY', $MODULE_NAME)}
				</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="fieldLabel {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldLabel_tagCloud">
					<label class="muted pull-right marginRight10px">
						{vtranslate('LBL_TAG_CLOUD', $MODULE_NAME)}
					</label>
				</td>
				<td class="fieldValue {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldValue_tagCloud">
					{assign var=TAG_CLOUD value=$RECORD->getTagCloudStatus()}
					{if $TAG_CLOUD}
						<img src={"prvPrfSelectedTick.gif"|vimage_path} alt="{vtranslate('LBL_SHOWN', $MODULE_NAME)}" title="{vtranslate('LBL_SHOWN', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_SHOWN', $MODULE_NAME)}
					{else}
						<img src={"no.gif"|vimage_path} alt="{vtranslate('LBL_HIDDEN', $MODULE_NAME)}" title="{vtranslate('LBL_HIDDEN', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_HIDDEN', $MODULE_NAME)}
					{/if}
				</td><td class="{$WIDTHTYPE}"></td><td class="{$WIDTHTYPE}"></td>
			</tr>
		</tbody>
	</table>
	<br>
	{* Tag Clous block ends *}

	{* Masking settings block starts *}
	<table class="table table-bordered equalSplit detailview-table">
		<thead>
			<tr>
				<th class="blockHeader" colspan="4">
					{vtranslate('LBL_MASKING_SETTINGS', $MODULE_NAME)}
				</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="fieldLabel {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldLabel_mobileMask">
					<label class="muted pull-right marginRight10px">
						{vtranslate('LBL_MOBILE_MASK', $MODULE_NAME)}
					</label>
				</td>
				<td class="fieldValue {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldValue_mobileMask">
					{if $IS_MOBILE_MASK}
						<img src={"prvPrfSelectedTick.gif"|vimage_path} alt="{vtranslate('LBL_ENABLED', $MODULE_NAME)}" title="{vtranslate('LBL_ENABLED', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_ENABLED', $MODULE_NAME)}
					{else}
						<img src={"no.gif"|vimage_path} alt="{vtranslate('LBL_DISABLED', $MODULE_NAME)}" title="{vtranslate('LBL_DISABLED', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_DISABLED', $MODULE_NAME)}
					{/if}
				</td>
				<td class="fieldLabel {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldLabel_emailMask">
					<label class="muted pull-right marginRight10px">
						{vtranslate('LBL_EMAIL_MASK', $MODULE_NAME)}
					</label>
				</td>
				<td class="fieldValue {$WIDTHTYPE}" id="{$MODULE}_detailView_fieldValue_emailMask">
					{if $IS_EMAIL_MASK}
						<img src={"prvPrfSelectedTick.gif"|vimage_path} alt="{vtranslate('LBL_ENABLED', $MODULE_NAME)}" title="{vtranslate('LBL_ENABLED', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_ENABLED', $MODULE_NAME)}
					{else}
						<img src={"no.gif"|vimage_path} alt="{vtranslate('LBL_DISABLED', $MODULE_NAME)}" title="{vtranslate('LBL_DISABLED', $MODULE_NAME)}" height="12" width="12">&nbsp;&nbsp;{vtranslate('LBL_DISABLED', $MODULE_NAME)}
					{/if}
				</td>
			</tr>
		</tbody>
	</table>
	<br>
	{* Masking settings block ends *}
{/strip}