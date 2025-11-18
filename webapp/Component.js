sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"com/wella/Wella_01/model/models"
], function (UIComponent, Device, models) {
	"use strict";

	return UIComponent.extend("com.wella.Wella_01.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function () {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// enable routing
			this.getRouter().initialize();

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
			
			// Check for security roles
			sap.ui.getCore().roleRequestor = false;
			sap.ui.getCore().roleRegistrationTeam = false;
			sap.ui.getCore().roleRegistrationTeamAdmin = false;
			
            $.ajax({
				url: "security/Requestor.txt",
				type: "GET",
				success: function(data){
                    sap.ui.getCore().roleRequestor = true;
				},
				error: function(data) {
                    sap.ui.getCore().roleRequestor = false;
				}
			});
            $.ajax({
				url: "security/RegistrationTeam.txt",
				type: "GET",
				success: function(data){
                    sap.ui.getCore().roleRegistrationTeam = true;
				},
				error: function(data) {
                    sap.ui.getCore().roleRegistrationTeam = false;
				}
			});
            $.ajax({
				url: "security/RegistrationTeamAdmin.txt",
				type: "GET",
				success: function(data){
                    sap.ui.getCore().roleRegistrationTeamAdmin = true;
				},
				error: function(data) {
                    sap.ui.getCore().roleRegistrationTeamAdmin = false;
				}
			});
			
		}
	});
});