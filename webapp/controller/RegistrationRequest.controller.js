sap.ui.define([
	'sap/ui/core/mvc/Controller',
	'sap/ui/model/json/JSONModel',
	'sap/m/MessageBox',
	'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator'
], function(Controller, JSONModel, MessageBox, Filter, FilterOperator) {
	"use strict";
	
	var RegID = "";
	var RegStatus = "";
    var oContext = "";
    
    var oUserInfo = {};
	oUserInfo.firstname = "";
	oUserInfo.lastname = "";
	oUserInfo.email = "";
	oUserInfo["user.telephonenumber"] = "";
	oUserInfo["user.streetaddress"] = "";
	oUserInfo["user.city"] = "";
	oUserInfo["user.state"] = "";
	oUserInfo["user.postalcode"] = "";
	oUserInfo["user.physicaldeliveryofficename"] = "";
	oUserInfo["user.postalcode"] = "";
    
    var operationMode = "";
    
	var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
		pattern: "yyyy-MM-dd"
	});
	
    var oAddIRCDialog;
    var oShowProductErrorsDialog;

	return Controller.extend("com.wella.Wella_01.controller.RegistrationRequest", {
		onInit: function() {
			this.checkSecurityRoles();
			
			this.oModel = this.getOwnerComponent().getModel("dataModel");
			//.setUseBatch(false)
			this.getView().setModel(this.oModel);
			
            oContext = this;
            
            // Initiate Add IRC Dialog
            oAddIRCDialog = this.getView().byId("addIRCDialog");
            if (!oAddIRCDialog) {
                oAddIRCDialog = sap.ui.xmlfragment(this.getView().getId(), "com.wella.Wella_01.view.AddIRCDialog", this);
                this.getView().addDependent(oAddIRCDialog);
                
				var fnValidator = function(args){
					var text = args.text;
					return new sap.m.Token({key: text, text: text});
				};
	
				this.byId("multiIRC").addValidator(fnValidator);
            }
            // Initiate Show Product Errors Dialog
            oShowProductErrorsDialog = this.getView().byId("showProductErrorsDialog");
            if (!oShowProductErrorsDialog) {
                oShowProductErrorsDialog = sap.ui.xmlfragment(this.getView().getId(), "com.wella.Wella_01.view.ShowProductErrors", this);
                this.getView().addDependent(oShowProductErrorsDialog);
            }
			
            sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteAddRegistrationRequest").attachMatched(this.initAdd, this);
            sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteEditRegistrationRequest").attachMatched(this.initData, this);
            
		},
        checkSecurityRoles: function() {
			if (!sap.ui.getCore().roleRequestor && !sap.ui.getCore().roleRegistrationTeam && !sap.ui.getCore().roleRegistrationTeamAdmin) {
	            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
	            oRouter.navTo("RouteBlank");
			}
        	
			if (sap.ui.getCore().roleRegistrationTeamAdmin) {
				this.byId("btnUnsubmit").setVisible(true);
			}
			
        },
        initAdd: function(oEvent) {
        	operationMode = "Create";
            this.getView().unbindElement();
            
        	this.byId("headBox").setVisible(false);
        	
        	this.byId("btnAddIRC").setEnabled(false);
        	this.byId("btnDeleteIRC").setEnabled(false);
        	this.byId("btnSubmit").setEnabled(false);
			this.byId("btnUnsubmit").setEnabled(false);
        	this.byId("idSaveBtn").setEnabled(true);
        	this.byId("fDescription").setEnabled(true);
        	this.byId("fCountry").setEnabled(true);
        	this.byId("fLaunchDate").setEnabled(true);
        	this.byId("fRenewal").setEnabled(true);
        	this.byId("fComments").setEnabled(true);
        	this.byId("fDistributor").setEnabled(true);
        	
        	
        	// Clear fields in case there was a previous edit
			RegID = "";
			RegStatus = "";
			this.byId("fDescription").setValue("");
			this.byId("fLaunchDate").setValue("");
			this.byId("fCompletionDate").setValue("");
			this.byId("fEstimationDate").setValue("");
			this.byId("fRenewal").setSelectedKey("");
			this.byId("fCountry").setValue("");
			this.byId("fDistributor").setValue("");
			this.byId("fComments").setValue("");
			this.byId("fSubRegion").setValue("");
			this.byId("fCostEstimate").setValue("");
			
			this.byId("idRequiredDocsTable").removeAllItems();
			this.byId("idProductsTable").removeAllItems();
			
			this.onIRCDataReceived();
			
			// Get User Info
			var oUserModel = new sap.ui.model.json.JSONModel();
			//oUserModel.loadData("/services/userapi/currentUser");
			oUserModel.loadData("/services/userapi/attributes");
			//oUserModel.loadData("/services/userapi/attributes?multiValuesAsArrays=true");
			oUserModel.attachRequestCompleted(function onCompleted(oEvent) {
				if (oEvent.getParameter("success")) {
					//console.log(this.getJSON());
					var oTempUserInfo = JSON.parse(this.getJSON());
					oUserInfo.firstname = oTempUserInfo.firstname;
					oUserInfo.lastname = oTempUserInfo.lastname;
					oUserInfo.email = oTempUserInfo.email;
					oUserInfo["user.telephonenumber"] = oTempUserInfo["user.telephonenumber"];
					oUserInfo["user.streetaddress"] = oTempUserInfo["user.streetaddress"];
					oUserInfo["user.city"] = oTempUserInfo["user.city"];
					oUserInfo["user.state"] = oTempUserInfo["user.state"];
					oUserInfo["user.postalcode"] = oTempUserInfo["user.postalcode"];
					oUserInfo["user.physicaldeliveryofficename"] = oTempUserInfo["user.physicaldeliveryofficename"];
					oUserInfo["user.postalcode"] = oTempUserInfo["user.postalcode"];
				} else {
					console.log(oEvent);
				}
			});
			
        },
        initData: function(oEvent) {
        	
        	operationMode = "Update";
            var oArguments = oEvent.getParameter("arguments");
            RegID = oArguments.RegID;
            
        	this.byId("headBox").setVisible(true);
        	
        	this.byId("btnAddIRC").setEnabled(true);
        	this.byId("btnDeleteIRC").setEnabled(true);
            
            var requestComplete = false;
            this.oModel.attachRequestCompleted(function(oEvent){
            	if (requestComplete == false && oEvent.getSource().getProperty("/RegistrationSet('" + RegID + "')/RegStatus") != undefined) {
            		requestComplete = true;
		            RegStatus = oEvent.getSource().getProperty("/RegistrationSet('" + RegID + "')/RegStatus");
		            
		            oContext.updateStatus(RegStatus);
            	}
            });
            
            
			
			// Get User Info
			var oUserModel = new sap.ui.model.json.JSONModel();
			//oUserModel.loadData("/services/userapi/currentUser");
			oUserModel.loadData("/services/userapi/attributes");
			//oUserModel.loadData("/services/userapi/attributes?multiValuesAsArrays=true");
			oUserModel.attachRequestCompleted(function onCompleted(oEvent) {
				if (oEvent.getParameter("success")) {
					//console.log(this.getJSON());
					var oTempUserInfo = JSON.parse(this.getJSON());
					oUserInfo.firstname = oTempUserInfo.firstname;
					oUserInfo.lastname = oTempUserInfo.lastname;
					oUserInfo.email = oTempUserInfo.email;
					oUserInfo["user.telephonenumber"] = oTempUserInfo["user.telephonenumber"];
					oUserInfo["user.streetaddress"] = oTempUserInfo["user.streetaddress"];
					oUserInfo["user.city"] = oTempUserInfo["user.city"];
					oUserInfo["user.state"] = oTempUserInfo["user.state"];
					oUserInfo["user.postalcode"] = oTempUserInfo["user.postalcode"];
					oUserInfo["user.physicaldeliveryofficename"] = oTempUserInfo["user.physicaldeliveryofficename"];
					oUserInfo["user.postalcode"] = oTempUserInfo["user.postalcode"];
				} else {
					console.log(oEvent);
				}
			});
            
            
            this.getView().bindElement("/RegistrationSet('" + RegID + "')");
            
			
            var oDocItemTemplate = new sap.m.ColumnListItem({
                cells: [
                    new sap.m.Text({text: "{CountryName}"}),
                    new sap.m.Text({text: "{Docname}"}),
                    new sap.m.Text({text: "{Information}"})
                ]
            });
            
            var oFilter = new Filter("Docregid", FilterOperator.EQ, RegID);
			this.byId("idRequiredDocsTable").bindItems({
			    path: "/RegDocuSet",
                template: oDocItemTemplate,
                filters: [oFilter]
			});
			
			this.byId("idProductsTable").removeAllItems();
			this.onIRCDataReceived();
			
            this.oModel.read("/RegistrationSet('" + RegID + "')/RegProductSet", {
            	sorters: [					
					new sap.ui.model.Sorter("IrcId", false)
				],
                success: function(oData, response) {
                    //console.log("Read Products", oData);
        			for(var i=0; i<oData.results.length; i++){
	                    var oIRC = oData.results[i];
			            var oIRCItem = new sap.m.ColumnListItem({
							type: "Active",
							press: oContext.onIRCPress,
			                cells: [
			                    new sap.m.Text({text: oIRC.IrcId}),
			                    new sap.m.Text({text: oIRC.IrcDesc}),
			                    new sap.m.Text({text: oIRC.House}),
			                    new sap.m.Text({text: oIRC.Brand}),
			                    new sap.m.Text({text: oIRC.Rangeline}),
			                    new sap.m.Text({text: oIRC.Frmlno})
			                ],
		                    customData: [
		                    	{
			                        key: "Blkmfg",
			                        value: oIRC.Blkmfg
			                    },
		                    	{
			                        key: "Brandid",
			                        value: oIRC.Brandid
			                    },
		                    	{
			                        key: "CoreCategory",
			                        value: oIRC.CoreCategory
			                    },
		                    	{
			                        key: "Division",
			                        value: oIRC.Division
			                    },
		                    	{
			                        key: "Expdate",
			                        value: oIRC.Expdate
			                    },
		                    	{
			                        key: "Filler",
			                        value: oIRC.Filler
			                    },
		                    	{
			                        key: "Houseid",
			                        value: oIRC.Houseid
			                    },
		                    	{
			                        key: "Origincntry",
			                        value: oIRC.Origincntry
			                    },
		                    	{
			                        key: "ProdRegstat",
			                        value: oIRC.ProdRegstat
			                    },
		                    	{
			                        key: "Prodcomments",
			                        value: oIRC.Prodcomments
			                    },
		                    	{
			                        key: "Prodregid",
			                        value: oIRC.Prodregid
			                    },
		                    	{
			                        key: "RangeLineid",
			                        value: oIRC.RangeLineid
			                    }
		                    ]
			            });
			            
						oContext.byId("idProductsTable").addItem(oIRCItem);
        			}
        			
        			oContext.onIRCDataReceived();
                },
                error: function(oError) {
                    console.log(oError);
                }
            });
			
        },
        updateStatus: function(status) {
            if (status == "DRAFT") {
            	oContext.byId("btnAddIRC").setEnabled(true);
            	oContext.byId("btnDeleteIRC").setEnabled(true);
				oContext.byId("btnUnsubmit").setEnabled(false);
            	oContext.byId("idSaveBtn").setEnabled(true);
            	oContext.byId("fDescription").setEnabled(true);
            	oContext.byId("fCountry").setEnabled(true);
            	oContext.byId("fLaunchDate").setEnabled(true);
            	oContext.byId("fRenewal").setEnabled(true);
            	oContext.byId("fComments").setEnabled(true);
            	oContext.byId("fDistributor").setEnabled(true);
            	
            	var sLoggedEmail = oUserInfo.email;
            	var sRegEmail = oContext.byId("headEmail").getText();
				if (sLoggedEmail == sRegEmail) {
					this.byId("btnSubmit").setEnabled(true);
				} else {
					this.byId("btnSubmit").setEnabled(false);
				}
					
            } else {
            	oContext.byId("btnAddIRC").setEnabled(false);
            	oContext.byId("btnDeleteIRC").setEnabled(false);
            	oContext.byId("btnSubmit").setEnabled(false);
				oContext.byId("btnUnsubmit").setEnabled(true);
            	oContext.byId("idSaveBtn").setEnabled(false);
            	oContext.byId("fDescription").setEnabled(false);
            	oContext.byId("fCountry").setEnabled(false);
            	oContext.byId("fLaunchDate").setEnabled(false);
            	oContext.byId("fRenewal").setEnabled(false);
            	oContext.byId("fComments").setEnabled(false);
            	oContext.byId("fDistributor").setEnabled(false);
            }
			this.checkSecurityRoles();
        },
		onIRCDataReceived: function (oEvent) {
			var sCount = this.byId("idProductsTable").getItems().length;
			this.byId("tableTitleIRC").setText("IRCs (" + sCount + ")");
		},
		onIRCPress: function (oEvent) {
			var oItem = oEvent.getSource();
			var oBindingContext = oItem.getBindingContext();
			var IRCID = oEvent.getSource().getCells()[0].getText();
			
            var oRouter = sap.ui.core.UIComponent.getRouterFor(oContext);
            oRouter.navTo("RouteShowProduct", {
                RegID: RegID,
                IRCID: IRCID
            });
		},
        openAddIRCDialog: function() {
            oAddIRCDialog.open();
        },
        onRemoveIRC: function(oEvent) {
        	oContext.byId("idAddIRCTable").removeItem(oEvent.getSource().getParent());
        },
        removeLeadingZeros: function(str) {
			const regex = new RegExp("^0+(?!$)",'g');
			str = str.replaceAll(regex, "");
			return str;
		},
        onSaveIRCs: function() {
        	var aIRCItems = [];
        	var oIRCItem, oIRC;
        	
        	var oItems = this.byId("multiIRC").getTokens();
        	this.byId("multiIRC").removeAllTokens();
        	var IV_PRODUCTS = "";
        	
        	for(var i=0; i<oItems.length; i++){
            	var sIRC = oItems[i].getText();
            	
            	if (sIRC != "") {
            		IV_PRODUCTS += this.removeLeadingZeros(sIRC) + ";";
            	}
        	}
        	
        	
            var oEntry = {
                IV_PRODUCTS: IV_PRODUCTS
            };
            
            var bSaveEnabled = true;

            this.oModel.callFunction("/GetIrcData", {
                method: "GET",
                urlParameters: oEntry,
                success: function(oData, response) {
                	//console.log(response);
                	
                	for(var i=0; i<oData.results.length; i++){
            			var oItems = oContext.byId("idProductsTable").getItems();
		            	oIRC = oData.results[i];
		            	
		            	if (oIRC.IrcDesc == "The Material does not exist.") {
				            oIRCItem = new sap.m.ColumnListItem({
								type: "Inactive",
				                cells: [
				                    new sap.m.Text({text: oIRC.IrcId}),
				                    new sap.m.Text({text: oIRC.IrcDesc}),
				                    new sap.m.Text({text: ""}),
				                    new sap.m.Text({text: ""}),
				                    new sap.m.Text({text: ""}),
				                    new sap.m.Text({text: ""})
				                ]
				            }).addStyleClass("BadIRCRow");
				            
			            	var bInserted = false;
			            	if (oItems.length > 0) {
					            for (var j=0; j<oItems.length; j++) {
					            	var nItem = oItems[j].getCells()[0].getText();
					            	if (parseInt(oIRC.IrcId) < parseInt(nItem) && !bInserted) {
										oContext.byId("idProductsTable").insertItem(oIRCItem, j);
										bInserted = true;
					            	}
					            	if (j+1 == oItems.length && !bInserted) {
										oContext.byId("idProductsTable").addItem(oIRCItem);
					            	}
					            }
			            	} else {
				            	oContext.byId("idProductsTable").addItem(oIRCItem);
			            	}
		            	}
		            	
        				oContext.onIRCDataReceived();
						
		            }
                	for(var i=0; i<oData.results.length; i++){
            			var oItems = oContext.byId("idProductsTable").getItems();
		            	oIRC = oData.results[i];
		            	//console.log("IRCs from Check Service", oIRC);
		            	
		            	if (oIRC.IrcDesc != "The Material does not exist.") {
				            oIRCItem = new sap.m.ColumnListItem({
								type: "Active",
								press: oContext.onIRCPress,
				                cells: [
				                    new sap.m.Text({text: oIRC.IrcId}),
				                    new sap.m.Text({text: oIRC.IrcDesc}),
				                    new sap.m.Text({text: oIRC.House}),
				                    new sap.m.Text({text: oIRC.Brand}),
				                    new sap.m.Text({text: oIRC.Rangeline}),
				                    new sap.m.Text({text: oIRC.Frmlno})
				                ],
			                    customData: [
			                    	{
				                        key: "Blkmfg",
				                        value: oIRC.Blkmfg
				                    },
			                    	{
				                        key: "Brandid",
				                        value: oIRC.Brandid
				                    },
			                    	{
				                        key: "CoreCategory",
				                        value: oIRC.CoreCategory
				                    },
			                    	{
				                        key: "Division",
				                        value: oIRC.Division
				                    },
			                    	{
				                        key: "Expdate",
				                        value: oIRC.Expdate
				                    },
			                    	{
				                        key: "Filler",
				                        value: oIRC.Filler
				                    },
			                    	{
				                        key: "Houseid",
				                        value: oIRC.Houseid
				                    },
			                    	{
				                        key: "Origincntry",
				                        value: oIRC.Origincntry
				                    },
			                    	{
				                        key: "ProdRegstat",
				                        value: oIRC.ProdRegstat
				                    },
			                    	{
				                        key: "Prodcomments",
				                        value: oIRC.Prodcomments
				                    },
			                    	{
				                        key: "Prodregid",
				                        value: oIRC.Prodregid
				                    },
			                    	{
				                        key: "RangeLineid",
				                        value: oIRC.RangeLineid
				                    }
			                    ]
				            });
				            
			            	var bInserted = false;
			            	if (oItems.length > 0) {
					            for (var j=0; j<oItems.length; j++) {
					            	var nItem = oItems[j].getCells()[0].getText();
					            	if (parseInt(oIRC.IrcId) < parseInt(nItem) && !bInserted) {
										oContext.byId("idProductsTable").insertItem(oIRCItem, j);
										bInserted = true;
					            	}
					            	if (j+1 == oItems.length && !bInserted) {
										oContext.byId("idProductsTable").addItem(oIRCItem);
					            	}
					            }
			            	} else {
				            	oContext.byId("idProductsTable").addItem(oIRCItem);
			            	}
		            	}
			            
						
		            }
		            
		            var oItems = oContext.byId("idProductsTable").getItems();
		            
		            for(var i=0; i<oItems.length; i++){
		            	if (oItems[i].getCells()[1].getText() == "The Material does not exist.") {
		            		bSaveEnabled = false;
		            	}
		            }
		            
		            if (!bSaveEnabled) {
		            	oContext.byId("idSaveBtn").setEnabled(false);
		            	oContext.byId("btnSubmit").setEnabled(false);
		            } else {
		            	oContext.byId("idSaveBtn").setEnabled(true);
		            	oContext.byId("btnSubmit").setEnabled(true);
		            }
		            
        			oContext.onIRCDataReceived();
                },
                error: function(oError) {
                    console.log(oError);
                }
            });
        	
        	this.closeAddIRCDialog();
        },
        closeAddIRCDialog: function() {
        	this.byId("multiIRC").removeAllTokens();
            oAddIRCDialog.close();
        },
        onBackToView1: function(oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteView1");
        },
        onShowCreatedBy: function(oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteShowCreatedBy", {
                RegID: RegID
            });
        },
        onCopy: function() {
        	
            var oEntry = {
                IV_REGREQID: RegID,
				IV_CREATEDBY: oUserInfo.firstname + " " + oUserInfo.lastname,
				IV_EMAIL: oUserInfo.email,
				IV_PHONE: oUserInfo["user.telephonenumber"],
				IV_STREET: oUserInfo["user.streetaddress"] + ", " + oUserInfo["user.city"] + ", " + oUserInfo["user.state"] + " " + oUserInfo["user.postalcode"],
				IV_OFFICENAME: oUserInfo["user.physicaldeliveryofficename"],
				IV_POSTCODE: oUserInfo["user.postalcode"]
            };
            
            if (oEntry.IV_EMAIL === undefined) {
            	oEntry.IV_EMAIL = "";
            }
            if (oEntry.IV_PHONE === undefined) {
            	oEntry.IV_PHONE = "";
            }
            if (oEntry.IV_OFFICENAME === undefined) {
            	oEntry.IV_OFFICENAME = "";
            }
            if (oEntry.IV_POSTCODE === undefined) {
            	oEntry.IV_POSTCODE = "";
            }

            this.oModel.callFunction("/CopyRegistration", {
                method: "POST",
                urlParameters: oEntry,
                success: function(oData, response) {
                	RegID = oData.Regreqid;
                	oContext.getView().bindElement("/RegistrationSet('" + RegID + "')");
                	RegStatus = "DRAFT";
					oContext.oModel.refresh();
					
		            oContext.updateStatus("DRAFT");
	            	
					oContext.byId("idRequiredDocsTable").removeAllItems();
					oContext.byId("idRequiredDocsTable").unbindItems();
		            var oDocItemTemplate = new sap.m.ColumnListItem({
		                cells: [
		                    new sap.m.Text({text: "{CountryName}"}),
		                    new sap.m.Text({text: "{Docname}"}),
		                    new sap.m.Text({text: "{Information}"})
		                ]
		            });
		            
		            var oFilter = new Filter("Docregid", FilterOperator.EQ, RegID);
					oContext.byId("idRequiredDocsTable").bindItems({
					    path: "/RegDocuSet",
		                template: oDocItemTemplate,
		                filters: [oFilter]
					});
					
                },
                error: function(oError) {
                    console.log(oError);
                }
            });
        },
        onUnsubmit: function() {
        	
			MessageBox.confirm("Are you sure you want to unsubmit?", {
				onClose: function(oAction) {
					switch (oAction) {
						case "OK":
				            var oEntry = {
				                IV_REGREQID: RegID
				            };
				
				            oContext.oModel.callFunction("/RecallRegistration", {
				                method: "POST",
				                urlParameters: oEntry,
				                success: function(oData, response) {
				                    console.log(response);
									oContext.oModel.refresh(true);
						            oContext.updateStatus("DRAFT");
				                },
				                error: function(oError) {
				                    console.log(oError);
				                }
				            });
							break;
						case "CANCEL":
							break;
					}
				}
			});
			
        },
        onSubmit: function() {
        	
            var oIRCItems = this.byId("idProductsTable").getItems().length;
			var sCountry = this.byId("fCountry").getSelectedItem();
            
            if (oIRCItems > 0) {
            	if (sCountry !== null) {
					MessageBox.confirm("Are you sure you want to submit?", {
						onClose: function(oAction) {
							switch (oAction) {
								case "OK":
									
									// START onSave Code
						        	var oEntry = {};
						        
						
									oEntry.RegDesc = oContext.byId("fDescription").getValue();
									if (oContext.byId("fLaunchDate").getValue() != "") {
										oEntry.LaunchDat = oDateFormat.format(new Date(oContext.byId("fLaunchDate").getValue())) + "T00:00:00";
									}
									if (oContext.byId("fEstimationDate").getValue() != "") {
										oEntry.RegDat = oDateFormat.format(new Date(oContext.byId("fEstimationDate").getValue())) + "T00:00:00";
									}
									oEntry.Renewal = oContext.byId("fRenewal").getSelectedKey();
									oEntry.CountryKey = oContext.byId("fCountry").getSelectedKey();
									if (oContext.byId("fCountry").getSelectedItem() !== null) {
										oEntry.Country = oContext.byId("fCountry").getSelectedItem().getText();
									}
									oEntry.Distributor = oContext.byId("fDistributor").getValue();
									oEntry.Comments = oContext.byId("fComments").getValue();
									
									oEntry.Regreqid = RegID;
									
									var aProducts = [];
									var oProductEntry = {};
									
						            var oItems = oContext.byId("idProductsTable").getItems();
						            
						            for(var i=0; i<oItems.length; i++){
						            	oProductEntry = {};
						            	oProductEntry.IrcId = oItems[i].getCells()[0].getText();
						            	oProductEntry.IrcDesc = oItems[i].getCells()[1].getText();
								        oProductEntry.House = oItems[i].getCells()[2].getText();
								        oProductEntry.Brand = oItems[i].getCells()[3].getText();
								        oProductEntry.Rangeline = oItems[i].getCells()[4].getText();
								        oProductEntry.Frmlno = oItems[i].getCells()[5].getText();
				                		oProductEntry.Blkmfg = oContext.nullsToStrings(oItems[i].data("Blkmfg"));
				                		oProductEntry.Brandid = oContext.nullsToStrings(oItems[i].data("Brandid"));
				                		oProductEntry.CoreCategory = oContext.nullsToStrings(oItems[i].data("CoreCategory"));
				                		oProductEntry.Division = oContext.nullsToStrings(oItems[i].data("Division"));
				                		oProductEntry.Expdate = oContext.nullsToStrings(oItems[i].data("Expdate"));
				                		oProductEntry.Filler = oContext.nullsToStrings(oItems[i].data("Filler"));
				                		oProductEntry.Houseid = oContext.nullsToStrings(oItems[i].data("Houseid"));
				                		oProductEntry.Origincntry = oContext.nullsToStrings(oItems[i].data("Origincntry"));
				                		oProductEntry.ProdRegstat = oContext.nullsToStrings(oItems[i].data("ProdRegstat"));
				                		oProductEntry.Prodcomments = oContext.nullsToStrings(oItems[i].data("Prodcomments"));
				                		oProductEntry.Prodregid = oContext.nullsToStrings(oItems[i].data("Prodregid"));
				                		oProductEntry.RangeLineid = oContext.nullsToStrings(oItems[i].data("RangeLineid"));
						            	
										
						            	aProducts.push(oProductEntry);
						            }
						            
									oEntry.RegProductSet = aProducts;
									
									console.log(oEntry);
									
						            oContext.oModel.create("/RegistrationSet", oEntry, {
						                method: "POST",
						                success: function(oData, response) {
						                    //console.log(oData);
						                    //console.log(response);
								            var oEntrySubmit = {
								                IV_REGREQID: RegID,
								                IV_COMMIT: ""
								            };
								
								            oContext.oModel.callFunction("/SubmitRegistration", {
								                method: "POST",
								                urlParameters: oEntrySubmit,
								                success: function(oData, response) {
								                    console.log(response);
													oContext.oModel.refresh(true);
										            oContext.updateStatus("SUBMITTED");
								                },
								                error: function(oError) {
								                    console.log(oError);
								                    var aErrors = JSON.parse(oError.responseText);
								                    oContext.showProductErrors(aErrors.error.innererror.errordetails);
								                }
								            });
						                },
						                error: function(oError) {
						                    console.log(oError);
						                }
						            });
									
									oContext.oModel.refresh();
									// END onSave Code
									
									break;
								case "CANCEL":
									break;
							}
						}
					});
		        } else {
					MessageBox.error("Cannot submit request with no Country.");
		        }
            } else {
				MessageBox.error("Cannot submit request with no IRCs.");
            }
        	
        },
        titleCase: function(str) {
			str = str.toLowerCase().split(' ');
			for (var i = 0; i < str.length; i++) {
				str[i] = str[i].charAt(0).toUpperCase() + str[i].slice(1); 
			}
			return str.join(' ');
		},
        showProductErrors: function(aErrors) {
        	//console.log(aErrors);
        	
        	var bErrorsExist = false;
        	
        	for(var i=0; i<aErrors.length; i++){
        		if (aErrors[i].code == "ZCYRD01/025") {
	            	var sSeverity = aErrors[i].severity;
	            	var sMessage = aErrors[i].message;
	            	
	            	if (sSeverity == "error") {
	            		bErrorsExist = true;
	            	}
	            	
		            var oErrorItem = new sap.m.ColumnListItem({
						type: "Inactive",
		                cells: [
		                    new sap.m.Text({text: this.titleCase(sSeverity)}),
		                    new sap.m.Text({text: sMessage})
		                ]
		            });
	            	
	            	
					this.byId("idProductErrorTable").addItem(oErrorItem);
					
					
        		}
					
            }
	            
	    	if (bErrorsExist) {
	    		this.byId("btnErrorAccept").setVisible(false);
	    	} else {
	    		this.byId("btnErrorAccept").setVisible(true);
	    	}
            
            oShowProductErrorsDialog.open();
        },
        onCloseErrorDialog: function() {
			this.byId("idProductErrorTable").removeAllItems();
			
			this.oModel.refresh(true);
			
        	oShowProductErrorsDialog.close();
        },
        onAcceptErrorDialog: function() {
        	
            var oEntry = {
                IV_REGREQID: RegID,
                IV_COMMIT: "X"
            };

            this.oModel.callFunction("/SubmitRegistration", {
                method: "POST",
                urlParameters: oEntry,
                success: function(oData, response) {
                    //console.log(response);
					oContext.oModel.refresh(true);
		            oContext.updateStatus("SUBMITTED");
                },
                error: function(oError) {
                    //console.log(oError);
                    var aErrors = JSON.parse(oError.responseText);
                    oContext.showProductErrors(aErrors.error.innererror.errordetails);
                }
            });
            
        	oShowProductErrorsDialog.close();
            
        },
        onCancel: function() {
        	
			MessageBox.confirm("Are you sure you want to close without changes?", {
				onClose: function(oAction) {
					switch (oAction) {
						case "OK":
							oContext.onBackToView1();
							break;
						case "CANCEL":
							break;
					}
				}
			});
			
        },
        onDelete: function() {
        	
			switch (operationMode) {
				case "Create":
					MessageBox.confirm("Are you sure you want to delete this registration?", {
						onClose: function(oAction) {
							switch (oAction) {
								case "OK":
									oContext.onBackToView1();
									break;
								case "CANCEL":
									break;
							}
						}
					});
					break;
				case "Update":
					if (RegStatus == "DRAFT") {
						MessageBox.confirm("Are you sure you want to delete this registration?", {
							onClose: function(oAction) {
								switch (oAction) {
									case "OK":
							            oContext.oModel.remove("/RegistrationSet('" + RegID + "')", {
							                method: "POST",
							                success: function(oData, response) {
							                    console.log(response);
							                },
							                error: function(oError) {
							                    console.log(oError);
							                }
							            });
							            oContext.onBackToView1();
										break;
									case "CANCEL":
										break;
								}
							}
						});
					} else {
						MessageBox.information("Registration Request is not with status Draft.");
					}
					break;
			}
			
        },
        onDeleteIRC: function(oEvent) {
            var oItems = this.byId("idProductsTable").getSelectedItems();
            
            
            for(var i=0; i<oItems.length; i++){
            	this.byId("idProductsTable").removeItem(oItems[i]);
            	var sIRC = oItems[i].getCells()[0].getText();
	            
            }
            
            
            var oItems = this.byId("idProductsTable").getItems();
            var bSaveEnabled = true;
            
            for(var i=0; i<oItems.length; i++){
            	var oItemDesc = oItems[i].getCells()[1].getText();
            	if (oItemDesc == "The Material does not exist.") {
            		bSaveEnabled = false;
            		break;
            	}
            }
            if (!bSaveEnabled) {
            	oContext.byId("idSaveBtn").setEnabled(false);
            	oContext.byId("btnSubmit").setEnabled(false);
            } else {
            	oContext.byId("idSaveBtn").setEnabled(true);
            	oContext.byId("btnSubmit").setEnabled(true);
            }
            
			oContext.onIRCDataReceived();
        },
        routeToEdit: function() {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteEditRegistrationRequest", {
                RegID: RegID
            });
        },
        nullsToStrings: function(str) {
            if (str == null) {
            	return "";
            } else {
            	return str;
            }
        },
        onSave: function() {
            
            var oDraftIndicator = this.byId("draftIndicator");
            
            oDraftIndicator.showDraftSaving();
            
        	
        	var oEntry = {};
        

			oEntry.RegDesc = this.byId("fDescription").getValue();
			if (this.byId("fLaunchDate").getValue() != "") {
				oEntry.LaunchDat = oDateFormat.format(new Date(this.byId("fLaunchDate").getValue())) + "T00:00:00";
			}
			if (this.byId("fEstimationDate").getValue() != "") {
				oEntry.RegDat = oDateFormat.format(new Date(this.byId("fEstimationDate").getValue())) + "T00:00:00";
			}
			oEntry.Renewal = this.byId("fRenewal").getSelectedKey();
			oEntry.CountryKey = this.byId("fCountry").getSelectedKey();
			if (this.byId("fCountry").getSelectedItem() !== null) {
				oEntry.Country = this.byId("fCountry").getSelectedItem().getText();
			}
			oEntry.Distributor = this.byId("fDistributor").getValue();
			oEntry.Comments = this.byId("fComments").getValue();
			
			switch (operationMode) {
				case "Create":
					oEntry.CreatedBy = oUserInfo.firstname + " " + oUserInfo.lastname;
					oEntry.Email = oUserInfo.email;
					oEntry.Phone = oUserInfo["user.telephonenumber"];
					oEntry.Street = oUserInfo["user.streetaddress"] + ", " + oUserInfo["user.city"] + ", " + oUserInfo["user.state"] + " " + oUserInfo["user.postalcode"];
					oEntry.OfficeName = oUserInfo["user.physicaldeliveryofficename"];
					oEntry.PostCode = oUserInfo["user.postalcode"];
					//console.log(oUserInfo);
					//console.log(oEntry);
		            this.oModel.create("/RegistrationSet", oEntry, {
		                method: "POST",
		                success: function(oData, response) {
		                    console.log(oData);
		                    console.log(response);
		                    RegID = oData.Regreqid;
		                    oContext.routeToEdit();
		                },
		                error: function(oError) {
		                    console.log(oError);
		                }
		            });
					break;
				case "Update":
					oEntry.Regreqid = RegID;
					
					var aProducts = [];
					var oProductEntry = {};
					
		            var oItems = this.byId("idProductsTable").getItems();
		            
		            for(var i=0; i<oItems.length; i++){
		            	oProductEntry = {};
		            	oProductEntry.IrcId = oItems[i].getCells()[0].getText();
		            	oProductEntry.IrcDesc = oItems[i].getCells()[1].getText();
				        oProductEntry.House = oItems[i].getCells()[2].getText();
				        oProductEntry.Brand = oItems[i].getCells()[3].getText();
				        oProductEntry.Rangeline = oItems[i].getCells()[4].getText();
				        oProductEntry.Frmlno = oItems[i].getCells()[5].getText();
                		oProductEntry.Blkmfg = this.nullsToStrings(oItems[i].data("Blkmfg"));
                		oProductEntry.Brandid = this.nullsToStrings(oItems[i].data("Brandid"));
                		oProductEntry.CoreCategory = this.nullsToStrings(oItems[i].data("CoreCategory"));
                		oProductEntry.Division = this.nullsToStrings(oItems[i].data("Division"));
                		oProductEntry.Expdate = this.nullsToStrings(oItems[i].data("Expdate"));
                		oProductEntry.Filler = this.nullsToStrings(oItems[i].data("Filler"));
                		oProductEntry.Houseid = this.nullsToStrings(oItems[i].data("Houseid"));
                		oProductEntry.Origincntry = this.nullsToStrings(oItems[i].data("Origincntry"));
                		oProductEntry.ProdRegstat = this.nullsToStrings(oItems[i].data("ProdRegstat"));
                		oProductEntry.Prodcomments = this.nullsToStrings(oItems[i].data("Prodcomments"));
                		oProductEntry.Prodregid = this.nullsToStrings(oItems[i].data("Prodregid"));
                		oProductEntry.RangeLineid = this.nullsToStrings(oItems[i].data("RangeLineid"));
		            	
						
		            	aProducts.push(oProductEntry);
		            }
		            
					oEntry.RegProductSet = aProducts;
					
					console.log(oEntry);
					
		            this.oModel.create("/RegistrationSet", oEntry, {
		                method: "POST",
		                success: function(oData, response) {
		                    //console.log(oData);
		                    //console.log(response);
		                },
		                error: function(oError) {
		                    console.log(oError);
		                }
		            });
					break;
			}
			
			this.oModel.refresh();
			
        }
	});
});
