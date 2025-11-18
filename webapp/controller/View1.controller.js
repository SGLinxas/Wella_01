sap.ui.define([
	'sap/ui/core/mvc/Controller',
	'sap/ui/model/json/JSONModel',
	'sap/ui/model/Filter',
	'sap/m/MessageBox'
], function(Controller, JSONModel, Filter, MessageBox) {
	"use strict";
	
    var oContext = "";
	var oDataObj = {};
	var oSurfDataSet;
	
	var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
		pattern: "yyyy-MM-dd",
		UTC: true
	});

	return Controller.extend("com.wella.Wella_01.controller.View1", {
		onInit: function() {
			this.checkSecurityRoles();
			
			this.oModel = this.getOwnerComponent().getModel("dataModel");
			this.getView().setModel(this.oModel);
			
			this.oModel.setSizeLimit(100000);
			
	        this.oJSONModel = new JSONModel();
			
            oContext = this;

			
			
			var populateFilters = true;
            this.oModel.attachRequestCompleted(function(oEvent){
            	if (populateFilters) {
            		populateFilters = false;
            		
					oDataObj = oEvent.getSource().oData;
					//console.log(oDataObj);
					
					oContext.oModel.read("/SurfDataSet", {
						success: function(response) {
							oSurfDataSet = response.results;
							//oContext.populateUniqueFilters();
						}, error: function(e){
						    console.log("Failed to read SurfDataSet");
						}
					});
            	}
            });
            
            
			var fnValidator = function(args){
				var text = args.text;
				return new sap.m.Token({key: text, text: text});
			};

			this.byId("oFilter1").addValidator(fnValidator);
			this.byId("oFilter10").addValidator(fnValidator);
			this.byId("oFilter11").addValidator(fnValidator);
            
            
            sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteView1").attachMatched(this.backFromRegistration, this);
            
            
            /*this.byId("oFilter1").addEventDelegate({
				onfocusout: function() {
					oContext.checkTokenValidity();
				}
			});*/
            
		},
        checkSecurityRoles: function() {
			if (!sap.ui.getCore().roleRequestor && !sap.ui.getCore().roleRegistrationTeam && !sap.ui.getCore().roleRegistrationTeamAdmin) {
	            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
	            oRouter.navTo("RouteBlank");
			}
        	
			/*if (sap.ui.getCore().roleRegistrationTeam) {
				this.byId("btnAddRegistration").setVisible(false);
			} else if (sap.ui.getCore().roleRegistrationTeamAdmin) {
				this.byId("btnAddRegistration").setVisible(false);
			}*/
			
        },
		backFromRegistration: function () {
			this.oModel.refresh();
		},
		surfDataReceived: function (oEvent) {
			var sCount = oEvent.getParameter("data").results.length;
			oContext.byId("tableTitle").setText("Registration Requests (" + sCount + ")");
		},
		populateUniqueFilters: function() {
			//console.log(oSurfDataSet);
			
			// Populate Status Filter with Unique Values
			/*var a = [];
			var b = [];
			
			for(var i=0; i<oSurfDataSet.length; i++) {
				if(a.indexOf(oSurfDataSet[i].RegStatus) === -1) {
					a.push(oSurfDataSet[i].RegStatus);
				}
			}
			
			for(var j=0; j<a.length; j++) {
				var object = {};
				object.RegStatus = a[j];
				b.push(object);
			}
			
			this.oJSONModel.setProperty("/Statuses", b);
			
			var oStatusListItem = new sap.ui.core.ListItem().bindProperty("key", "RegStatus");
			oStatusListItem.bindProperty("text", "RegStatus");
			this.byId("oFilter3").setModel(this.oJSONModel).bindAggregation("items", "/Statuses", oStatusListItem);*/
			
			
			// Populate Country Filter with Unique Values
			var a = [];
			var b = [];
			
			for(var i=0; i<oSurfDataSet.length; i++) {
				if(a.indexOf(oSurfDataSet[i].Country) === -1) {
					a.push(oSurfDataSet[i].Country);
				}
			}
			
			for(var j=0; j<a.length; j++) {
				var object = {};
				object.Country = a[j];
				b.push(object);
			}
			
			this.oJSONModel.setProperty("/Countries", b);
			
			var oCountryListItem = new sap.ui.core.ListItem().bindProperty("key", "Country");
			oCountryListItem.bindProperty("text", "Country");
			this.byId("oFilter4").setModel(this.oJSONModel).bindAggregation("items", "/Countries", oCountryListItem);
			
			
			// Populate Created By Filter with Unique Values
			a = [];
			b = [];
			
			for(var i=0; i<oSurfDataSet.length; i++) {
				if(a.indexOf(oSurfDataSet[i].CreatedBy) === -1) {
					a.push(oSurfDataSet[i].CreatedBy);
				}
			}
			
			for(var j=0; j<a.length; j++) {
				object = {};
				object.CreatedBy = a[j];
				b.push(object);
			}
			
			this.oJSONModel.setProperty("/CreatedBy", b);
			
			var oCreatedByListItem = new sap.ui.core.ListItem().bindProperty("key", "CreatedBy");
			oCreatedByListItem.bindProperty("text", "CreatedBy");
			this.byId("oFilter5").setModel(this.oJSONModel).bindAggregation("items", "/CreatedBy", oCreatedByListItem);
			
		},
		checkTokenValidity: function() {
			
        	var oItems = this.byId("oFilter1").getTokens();
			var aFilters = [];
        	var bInvalidTokenExists = false;
        	var aInvalidTokens = [];
			if (oItems.length > 0) {
	        	for(var i=0; i<oItems.length; i++) {
	            	var sItem = oItems[i].getText().replace(/\D/g,'');
	            	if (sItem.length == 9 && typeof parseInt(sItem) === 'number') {
	            		//console.log("good", parseInt(sItem), sItem.length, typeof parseInt(sItem));
						aFilters.push(new Filter("Regreqid", sap.ui.model.FilterOperator.EQ, sItem));
	            	} else {
	            		//console.log("bad", parseInt(sItem), sItem.length, typeof parseInt(sItem));
	        			oItems[i].addStyleClass("invalidToken");
	        			aInvalidTokens.push(oItems[i].getText());
	        			bInvalidTokenExists = true;
	            	}
	        	}
	        	if (bInvalidTokenExists) {
	        		$("#container-Wella_01---View1--oFilter1 .sapMTokenizerIndicator").addClass("invalidTokenizer");
	        		
	        		var sMessageString = "";
	        		for(var i=0; i<aInvalidTokens.length; i++) {
	        			sMessageString += aInvalidTokens[i] + "<br>";
	        		}
	        		MessageBox.error("Invalid Registration Request Number(s)", {
						actions: ["Remove and Submit", MessageBox.Action.CANCEL],
						emphasizedAction: "Remove and Submit",
						details: sMessageString,
						onClose: function (sAction) {
							console.log(sAction);
							switch (sAction) {
								case "Remove and Submit":
        							var oItems = oContext.byId("oFilter1").getTokens();
						        	for(var i=0; i<oItems.length; i++) {
						            	var sItem = oItems[i].getText().replace(/\D/g,'');
						            	if (sItem.length == 9 && typeof parseInt(sItem) === 'number') {
						            	} else {
						            		oContext.byId("oFilter1").removeToken(oItems[i]);
						            	}
						        	}
									return aFilters;
									break;
								case "CANCEL":
									return aFilters;
									break;
							}
						}
					});
	        	} else {
					return aFilters;
	        	}
			}
			
			
		},
		onSearch: function(bIgnore) {
			var bOKToSearch = true;
			var aFilters = [];
			
			var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
     			pattern: "yyyy-MM-ddTKK:mm:ss"
			});
			
            var oRegistrationItemTemplate = new sap.m.ColumnListItem({
            	vAlign: "Middle",
				type: "Active",
				press: oContext.onPress,
                cells: [
                    new sap.m.Text({text: "{Regreqid}"}),
                    new sap.m.Text({text: "{RegDesc}"}),
                    new sap.m.Text({text: "{RegStatus}"}),
					new sap.m.Text({text: "{CreatedBy}"}),
					new sap.m.Text({text: {
                                                path: 'CreatedOn',
                                                type: 'sap.ui.model.type.Date',
                                                formatOptions: {
                                                    pattern: 'MM/dd/yyyy',
                                                    strictParsing: true, 
                                                    UTC: true
                                                }
                                            }}),
					new sap.m.Text({text: "{Country}"}),
					new sap.m.Text({text: {
                                                path: 'SubmitDat',
                                                type: 'sap.ui.model.type.Date',
                                                formatOptions: {
                                                    pattern: 'MM/dd/yyyy',
                                                    strictParsing: true, 
                                                    UTC: true
                                                }
                                            }})
                ]
            });
            
			
			/*
			
						items="{
	                        path: '/SurfDataSet',
	                        events: {
	                        	dataReceived: '.surfDataReceived'
                        	}
	                    }"
	                    
	                    
							<ColumnListItem
									vAlign="Middle"
									type="Active"
									press="onPress">
								<cells>
									<Text text="{Regreqid}"/>
									<Text text="{RegDesc}"/>
									<Text text="{RegStatus}"/>
									<Text text="{CreatedBy}"/>
									<Text text="{
                                                path: 'CreatedOn',
                                                type: 'sap.ui.model.type.Date',
                                                formatOptions: {
                                                    pattern: 'MM/dd/yyyy',
                                                    strictParsing: true, 
                                                    UTC: true
                                                }
                                            }"/>
									<Text text="{Country}"/>
									<Text text="{
                                                path: 'SubmitDat',
                                                type: 'sap.ui.model.type.Date',
                                                formatOptions: {
                                                    pattern: 'MM/dd/yyyy',
                                                    strictParsing: true, 
                                                    UTC: true
                                                }
                                            }"/>
								</cells>
							</ColumnListItem>
            */
			
			/*// Old Filter 1
        	var oItems = this.byId("oFilter1").getTokens();
			if (oItems.length > 0) {
	        	for(var i=0; i<oItems.length; i++){
	            	var sItem = oItems[i].getText();
					aFilters.push(new Filter("Regreqid", sap.ui.model.FilterOperator.EQ, sItem));
	        	}
			}*/
			// New Filter 1 for checking token validity
        	//aFilters = aFilters.concat(this.checkTokenValidity());
        	var oItems = this.byId("oFilter1").getTokens();
			//var aFilters = [];
        	var bInvalidTokenExists = false;
        	var aInvalidTokens = [];
			if (oItems.length > 0) {
        		bOKToSearch = false;
	        	for(var i=0; i<oItems.length; i++) {
	            	var sItem = oItems[i].getText().replace(/\D/g,'');
	            	if (sItem.length == 9 && typeof parseInt(sItem) === 'number') {
	            		//console.log("good", parseInt(sItem), sItem.length, typeof parseInt(sItem));
						aFilters.push(new Filter("Regreqid", sap.ui.model.FilterOperator.EQ, sItem));
	            	} else {
	            		//console.log("bad", parseInt(sItem), sItem.length, typeof parseInt(sItem));
	        			oItems[i].addStyleClass("invalidToken");
	        			aInvalidTokens.push(oItems[i].getText());
	        			bInvalidTokenExists = true;
	            	}
	        	}
	        	if (bInvalidTokenExists) {
	        		$("#container-Wella_01---View1--oFilter1 .sapMTokenizerIndicator").addClass("invalidTokenizer");
	        		
	        		var sMessageString = "";
	        		for(var i=0; i<aInvalidTokens.length; i++) {
	        			sMessageString += aInvalidTokens[i] + "<br>";
	        		}
	        		if (!bIgnore) {
		        		MessageBox.error("Invalid Registration Request Number(s)", {
							actions: ["Remove and Submit", MessageBox.Action.CANCEL],
							emphasizedAction: "Remove and Submit",
							details: sMessageString,
							onClose: function (sAction) {
								switch (sAction) {
									case "Remove and Submit":
	        							var oItems = oContext.byId("oFilter1").getTokens();
							        	for(var i=0; i<oItems.length; i++) {
							            	var sItem = oItems[i].getText().replace(/\D/g,'');
							            	if (sItem.length == 9 && typeof parseInt(sItem) === 'number') {
							            	} else {
							            		oContext.byId("oFilter1").removeToken(oItems[i]);
							            	}
							        	}
							        	oContext.onSearch(false);
										break;
									case "CANCEL":
							        	//oContext.onSearch(true);
										break;
								}
							}
						});
	        		} else {
			        	bOKToSearch = true;
		        	}
	        	} else {
		        	bOKToSearch = true;
	        	}
			}
			
			if (this.byId("oFilter2").getValue() != "") {
				aFilters.push(new Filter("RegDesc", sap.ui.model.FilterOperator.Contains, this.byId("oFilter2").getValue()));
			}
			
			var aSelectedKeys = this.byId("oFilter3").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aRegStatusFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aRegStatusFilters.push(new Filter("RegStatus", sap.ui.model.FilterOperator.EQ, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aRegStatusFilters));
			}
			
			
			aSelectedKeys = this.byId("oFilter4").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aCountryFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aCountryFilters.push(new Filter("Country", sap.ui.model.FilterOperator.EQ, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aCountryFilters));
			}
			
			
			aSelectedKeys = this.byId("oFilter5").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aCreatedByFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aCreatedByFilters.push(new Filter("CreatedBy", sap.ui.model.FilterOperator.EQ, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aCreatedByFilters));
			}
			
			
			var dFrom = this.byId("oFilter6").getDateValue(),
				dTo = this.byId("oFilter6").getSecondDateValue();
			//console.log(dFrom, dTo);
			if (dFrom !== null && dTo !== null) {
				var oDateFrom = oFormatDate.format(dFrom);
			    oDateFrom = oDateFrom.split("T");
			    dFrom = oDateFrom[0];
			    
				var oDateTo = oFormatDate.format(dTo);
			    oDateTo = oDateTo.split("T");
			    dTo = oDateTo[0];
			    
				//console.log(dFrom, dTo);
				aFilters.push(new Filter("CreatedOn", sap.ui.model.FilterOperator.BT, dFrom, dTo));
			}
			
			
			dFrom = this.byId("oFilter7").getDateValue();
			dTo = this.byId("oFilter7").getSecondDateValue();
			if (dFrom !== null && dTo !== null) {
				oDateFrom = oFormatDate.format(dFrom);
			    oDateFrom = oDateFrom.split("T");
			    dFrom = oDateFrom[0];
			    
				oDateTo = oFormatDate.format(dTo);
			    oDateTo = oDateTo.split("T");
			    dTo = oDateTo[0];
			    
				aFilters.push(new Filter("SubmitDat", sap.ui.model.FilterOperator.BT, dFrom, dTo));
			}
			
			
			dFrom = this.byId("oFilter8").getDateValue();
			dTo = this.byId("oFilter8").getSecondDateValue();
			if (dFrom !== null && dTo !== null) {
				oDateFrom = oFormatDate.format(dFrom);
			    oDateFrom = oDateFrom.split("T");
			    dFrom = oDateFrom[0];
			    
				oDateTo = oFormatDate.format(dTo);
			    oDateTo = oDateTo.split("T");
			    dTo = oDateTo[0];
			    
				aFilters.push(new Filter("LaunchDat", sap.ui.model.FilterOperator.BT, dFrom, dTo));
			}
			
			
			dFrom = this.byId("oFilter9").getDateValue();
			dTo = this.byId("oFilter9").getSecondDateValue();
			if (dFrom !== null && dTo !== null) {
				oDateFrom = oFormatDate.format(dFrom);
			    oDateFrom = oDateFrom.split("T");
			    dFrom = oDateFrom[0];
			    
				oDateTo = oFormatDate.format(dTo);
			    oDateTo = oDateTo.split("T");
			    dTo = oDateTo[0];
			    
				aFilters.push(new Filter("EstDat", sap.ui.model.FilterOperator.BT, dFrom, dTo));
			}
			
			
        	var oItems = this.byId("oFilter10").getTokens();
			if (oItems.length > 0) {
	        	for(var i=0; i<oItems.length; i++){
	            	sItem = oItems[i].getText();
					aFilters.push(new Filter("IrcId", sap.ui.model.FilterOperator.EQ, sItem));
	        	}
			}
        	oItems = this.byId("oFilter11").getTokens();
			if (oItems.length > 0) {
	        	for(var i=0; i<oItems.length; i++){
	            	sItem = oItems[i].getText();
					aFilters.push(new Filter("Frmlno", sap.ui.model.FilterOperator.Contains, sItem));
	        	}
			}
			
			
			aSelectedKeys = this.byId("oFilter12").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aHouseFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aHouseFilters.push(new Filter("Houseid", sap.ui.model.FilterOperator.EQ, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aHouseFilters));
			}
			
			aSelectedKeys = this.byId("oFilter13").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aBrandFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aBrandFilters.push(new Filter("Brandid", sap.ui.model.FilterOperator.Contains, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aBrandFilters));
			}
			
			aSelectedKeys = this.byId("oFilter14").getSelectedKeys();
			if (aSelectedKeys.length > 0) {
				var aRangelineFilters = [];
				for(var i=0; i<aSelectedKeys.length; i++) {
					aRangelineFilters.push(new Filter("RangeLineid", sap.ui.model.FilterOperator.Contains, aSelectedKeys[i]));
				}
				aFilters.push(new Filter(aRangelineFilters));
			}
			
			if (bOKToSearch) {
				this.byId("idRegistrationsTable").bindItems({
				    path: "/SurfDataSet",
	                template: oRegistrationItemTemplate,
				    events: {
				        dataReceived: oContext.surfDataReceived
			        }
				});
				this.byId("idRegistrationsTable").getBinding("items").filter(aFilters, sap.ui.model.FilterType.Application);
			}
		},
		onClear: function() {
			this.byId("oFilter1").removeAllTokens();
			this.byId("oFilter2").setValue("");
			this.byId("oFilter3").setSelectedKeys();
			this.byId("oFilter4").setSelectedKeys();
			this.byId("oFilter5").setSelectedKeys();
			
			this.byId("oFilter6").setDateValue();
			this.byId("oFilter6").setSecondDateValue();
			this.byId("oFilter7").setDateValue();
			this.byId("oFilter7").setSecondDateValue();
			this.byId("oFilter8").setDateValue();
			this.byId("oFilter8").setSecondDateValue();
			this.byId("oFilter9").setDateValue();
			this.byId("oFilter9").setSecondDateValue();
			
			this.byId("oFilter10").removeAllTokens();
			this.byId("oFilter11").removeAllTokens();
			
			this.byId("oFilter12").setSelectedKeys();
			this.byId("oFilter13").setSelectedKeys();
			this.byId("oFilter14").setSelectedKeys();
			
			this.byId("idRegistrationsTable").removeAllItems();
			this.byId("tableTitle").setText("Registration Requests");
		},
		addRegistration: function (oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteAddRegistrationRequest");
		},
		onPress: function (oEvent) {
			var oItem = oEvent.getSource();
			var oBindingContext = oItem.getBindingContext();
			var RegID = oContext.oModel.getProperty("Regreqid", oBindingContext);
			
            var oRouter = sap.ui.core.UIComponent.getRouterFor(oContext);
            oRouter.navTo("RouteEditRegistrationRequest", {
                RegID: RegID
            });
		}
	});
});
