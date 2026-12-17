import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiEndpoint {
  baseUrl = environment.apiBaseUrl;

  home = {
    getInfo: 'home/info',
  };

  bills = {
    getBills: 'bills/getBills',
    getById: 'bills/getById',
    create: 'bills/create',
  };

  company = {
    getCompany: 'company/getCompanyInfo',
    updateCompany: 'company/saveCompanyInfo',
  };

  history = {
    getHistory: 'history/getHistory',
  };

  product = {
    getProducts: 'product/getProducts',
    getProductById: 'product/getProductById',
    createOrUpdateProduct: 'product/createOrUpdateProduct',
    deleteProduct: 'product/deleteProduct',
  };

  customer = {
    getCustomers: 'customer/getCustomers',
    createOrUpdateCustomer: 'customer/createOrUpdateCustomer',
    getCustomerById: 'customer/getCustomerById',
    deleteCustomer: 'customer/deleteCustomer',
  };
}
