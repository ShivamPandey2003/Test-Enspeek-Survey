
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
// import { LoaderService } from '../service/loader.service';
import { NgxSpinnerService } from 'ngx-spinner';

import { UrlService } from './url.service';
import { SystemService } from './system.service';

@Injectable({
  providedIn: 'root',
})
export class BotService {
  masterData: any;
  constructor(
    private httpClient: HttpClient,
    public urlsService: UrlService,
    private router: Router,
    private toastr: ToastrService,
    private spinner: NgxSpinnerService,
    public systemSr: SystemService
  ) {}

  callApi(
    action: any,
    options: {
      body?: any;
      headers?: HttpHeaders;
      params?: HttpParams;
      pathVariable?: any;
      observe?: 'response';
      responseType?: 'json';
    },
    hideError?: boolean
  ): Observable<any> {
    let urlObject = this.urlsService.urlObject[action];
    let method = urlObject.method;
    let url = urlObject.url + (options.pathVariable || '');
    this.masterData = this.systemSr.getLocalStorage();
    // if (action != 'login') {
    //   // console.log(this.systemSr.getMasterToken())
    //   // let anyObj =JSON.parse(this.masterData);
    //   options["body"]["apiToken"] = this.masterData["token"];
    //   options["headers"] = this.systemSr.getMasterToken();

    // }
    return this.httpClient.request(method, url, options).pipe(
      tap(
        (result) => {
          if (action != 'login') {
            if (result.header.code == 401) {
              // this.systemSr.clearCrosstabTable();
              localStorage.removeItem(this.systemSr.encFrData());
              this.router.navigate(['/']);
              this.spinner.hide();
              this.toastr.error('Session timed out. Please login again', '', {
                positionClass: 'toast-bottom-left',
              });
            } else if (result.header.code == 500) {
              this.spinner.hide();
              this.toastr.error(
                'There was an error while performing your request. Please contact the administrator.',
                '',
                {
                  positionClass: 'toast-bottom-left',
                }
              );
            } else if (result.header.code == 403) {
              this.spinner.hide();
              if (!hideError) {
                this.toastr.warning(result.header.message, '', {
                  positionClass: 'toast-bottom-left',
                });
              }
            } else if (result.header.code == 400) {
              this.spinner.hide();
              this.toastr.error(result.header.message, '', {
                positionClass: 'toast-bottom-left',
              });
            } else if (result.header.code == 200) {
              return result;
            }
          } else {
            return result;
          }
        },
        (error) => {
          // this.loaderService.hide();
          this.spinner.hide();
          if (error.status == 401) {
            this.spinner.hide();
            // this.systemSr.clearCrosstabTable();
            localStorage.removeItem(this.systemSr.encFrData());
            this.router.navigate(['/']);
            this.toastr.error('Session timed out. Please login again', '', {
              positionClass: 'toast-bottom-left',
            });
          } else if (error.status == 400) {
            this.toastr.error(error.error.header.message, '', {
              positionClass: 'toast-bottom-left',
            });
          } else if (error.status == 500) {
            // this.loaderService.hide();
            this.spinner.hide();
            this.toastr.error(
              'There was an error while performing your request. Please contact the administrator.',
              '',
              {
                positionClass: 'toast-bottom-left',
              }
            );
          } else {
            // this.loaderService.hide();
            this.spinner.hide();
            this.toastr.error(error.error.header.message, '', {
              positionClass: 'toast-bottom-left'
            });
          }
        }
      )
    );
  }
  
}
