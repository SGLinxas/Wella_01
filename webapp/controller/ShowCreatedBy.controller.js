sap.ui.define([
	'sap/ui/core/mvc/Controller'
], function(Controller) {
	"use strict";
	
	var RegID = "";

	return Controller.extend("com.wella.Wella_01.controller.ShowCreatedBy", {
		onInit: function() {
            sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteShowCreatedBy").attachMatched(this.initData, this);
		},
        initData: function(oEvent) {
            var oArguments = oEvent.getParameter("arguments");
            RegID = oArguments.RegID;
			
            this.getView().bindElement("/RegistrationSet('" + RegID + "')");
        },
        onBackToRegistrationRequest: function(oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteEditRegistrationRequest", {
                RegID: RegID
            });
        }
	});
});
