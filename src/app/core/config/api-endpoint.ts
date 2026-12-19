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

  invoice = {
    getInvoices: 'invoice/getInvoices',
    getInvoiceById: 'invoice/getInvoiceById',
    createAndUpdateInvoice: 'invoice/createAndUpdateInvoice',
    deleteInvoice: 'invoice/deleteInvoice',
    generateInvoicePdf: 'invoice/generateInvoicePdf',
    downloadInvoicePdf: 'invoice/downloadInvoicePdf',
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
