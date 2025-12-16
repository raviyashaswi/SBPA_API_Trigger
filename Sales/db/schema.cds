namespace my.sales.orders;

entity Orders {
  key ID                   : UUID;
      orderID              : String;
      customerName         : String;
      orderAmount          : Integer;
      expectedDeliveryDate : Date;
}
