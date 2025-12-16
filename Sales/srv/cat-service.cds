using my.sales.orders as my from '../db/schema';

service CatalogService @(path:'/cat',requires: 'authenticated-user'){
    entity Orders as projection on my.Orders;
}
