sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("salesui5dest.controller.View1", {
        onInit: function () {
            // Note: If you are using a non-default model, replace the empty string with the model name:
            // this.getView().setModel(this.getOwnerComponent().getModel("YourModelName"));
        },
        onSubmit: function () {
            // Gather form data
            var orderId = this.byId("orderIdInput").getValue();
            var customerName = this.byId("customerNameInput").getValue();
            // Use parseFloat for amount in case it's not a whole number, but parseInt is okay if it must be an integer.
            var orderAmount = parseInt(this.byId("orderAmountInput").getValue());
            var deliveryDate = this.byId("deliveryDateInput").getDateValue();

            // Validation (simple)
            if (!orderId || !customerName || isNaN(orderAmount) || !deliveryDate) {
                MessageToast.show("Please fill all fields correctly.");
                return;
            }

            // OData payload
            var newOrderPayload = {
                orderID: orderId,
                customerName: customerName,
                orderAmount: orderAmount,
                // Format as YYYY-MM-DD
                expectedDeliveryDate: deliveryDate.toISOString().split('T')[0]
            };

            var oModel = this.getView().getModel();
            if (!oModel) {
                MessageToast.show("No default model attached. Check manifest.json.");
                return;
            }

            // OData V4 Create Operation
            // 1. Get the List Binding for the entity set
            var oListBinding = oModel.bindList("/Orders");

            // 2. Create a new context (transient object)
            // Note: We don't need to manually specify a batch group ID here if the model uses the default behavior (changes sent with the next update/create/delete).
            // If you needed a specific batch group, you would use oListBinding.create({..., groupId: "myGroup"}).
            var oContext = oListBinding.create(newOrderPayload);

            // 3. Submit the change
            // The submitBatch method sends the batch request containing all pending changes (including the new entity).
            // We use the default change group ($auto) which is usually sent automatically or when submitBatch is called.
            oModel.submitBatch(oListBinding.getGroupId()).then(function () {
                MessageToast.show("Order created successfully!");
                this._resetForm();
            }.bind(this)).catch(function (oError) {
                // This catches the batch submission error
                console.error("Batch submit error:", oError);
                var sMsg = oError.message || "Unknown error during submission";
                MessageToast.show("Error submitting order: " + sMsg);

                // Optional: Delete the transient context on failure
                oContext.delete().catch(function (oDeleteError) {
                    console.error("Error deleting transient context:", oDeleteError);
                });
            }.bind(this));

            // The .created() promise (optional to check the status of the entity creation)
            oContext.created().then(function () {
                // This is generally redundant if you rely on the submitBatch success, 
                // but can be used for specific success handling after persistence.
                console.log("Entity created on server.");
            }).catch(function (oError) {
                // This promise catches the server-side error for the specific create operation.
                console.error("Server-side Create error:", oError);
                var sMsg = (oError.responseText && JSON.parse(oError.responseText).error.message) || oError.message || "Unknown error";
                MessageToast.show("Error creating order on server: " + sMsg);
            });
        },
        
        _resetForm: function () {
            this.byId("orderIdInput").setValue("");
            this.byId("customerNameInput").setValue("");
            this.byId("orderAmountInput").setValue("");
            this.byId("deliveryDateInput").setDateValue(null);
        }
    });
});