const cds = require('@sap/cds');
class catService extends cds.ApplicationService {
    init() {
        this.before(['CREATE'], this.entities.Orders, this.create_orders);
        return super.init();
    }
    async create_orders(req) {
        const sbpa = await cds.connect.to("Sales_SBPA");
        const payload = {
            "definitionId": "us10.f4e65a4ctrial.salesmanagementtriggers.salesOrderHandlingProcess",
            "context": {
                "customerName": req.data.customerName,
                "orderID": req.data.orderID,
                "orderAmount": req.data.orderAmount,
                "expectedDeliveryDate": req.data.expectedDeliveryDate
            }
        }
        
        console.log("request sent to cap generating payload to SBPA",payload,'Authorization', `Bearer ${req.user.token}`);
        try {
            // await sbpa.post('/workflow/rest/v1/workflow-instances', payload);
            const result = await sbpa.send({
                method: "POST",
                path: "/workflow/rest/v1/workflow-instances",
                data: payload,
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                
            });
            return result;
        } catch (err) {
            console.log("Workflow trigger failed: " + err.message)
            req.error(500, "Workflow trigger failed: " + err.message);
        }
    }
}

module.exports = catService;