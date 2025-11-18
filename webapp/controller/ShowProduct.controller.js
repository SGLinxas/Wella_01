sap.ui.define([
	'sap/ui/core/mvc/Controller'
], function(Controller) {
	"use strict";
	
	var RegID = "";
	var IRCID = "";

	return Controller.extend("com.wella.Wella_01.controller.ShowProduct", {
		onInit: function() {
			this.checkSecurityRoles();
			
			this.oModel = this.getOwnerComponent().getModel("dataModel");
			this.getView().setModel(this.oModel);
			
            sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteShowProduct").attachMatched(this.initData, this);
            
		},
        checkSecurityRoles: function() {
			if (!sap.ui.getCore().roleRequestor && !sap.ui.getCore().roleRegistrationTeam && !sap.ui.getCore().roleRegistrationTeamAdmin) {
	            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
	            oRouter.navTo("RouteBlank");
			}
        	
			/*if (sap.ui.getCore().roleRegistrationTeam) {
				this.byId("appToolbar").setVisible(false);
				this.byId("fRegistrationNotificationNumber").setEnabled(false);
				this.byId("fComments").setEnabled(false);
				this.byId("fExpirationDate").setEnabled(false);
			}*/
			
        },
        initData: function(oEvent) {
            var oArguments = oEvent.getParameter("arguments");
            RegID = oArguments.RegID;
            IRCID = oArguments.IRCID;
            
            this.getView().bindElement("/RegProductSet(Prodregid='" + RegID + "',IrcId='" + IRCID + "')");
			this.oModel.refresh(true);
			
        },
        onBackToRegistrationRequest: function() {
            this.byId("fRegistrationNotificationNumber").setValue("");
            this.byId("fComments").setValue("");
            this.byId("fExpirationDate").setValue("");
            
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteEditRegistrationRequest", {
                RegID: RegID
            });
        },
        onCancel: function() {
            this.onBackToRegistrationRequest();
        },
        onSave: function() {
        	
            var oDraftIndicator = this.byId("draftIndicator");
            oDraftIndicator.showDraftSaving();
            
            var oEntry = {};
            oEntry.Prodregid = RegID;
            oEntry.IrcId = IRCID;
            oEntry.Regnum = this.byId("fRegistrationNotificationNumber").getValue();
            oEntry.Prodcomments = this.byId("fComments").getValue();
            oEntry.Expdate = this.byId("fExpirationDate").getValue();
            
            
            this.oModel.update("/RegProductSet(Prodregid='" + RegID + "',IrcId='" + IRCID + "')", oEntry, {
                method: "POST",
                success: function(oData, response) {
                    console.log(response);
                },
                error: function(oError) {
                    console.log(oError);
                }
            });
        }
	});
});
