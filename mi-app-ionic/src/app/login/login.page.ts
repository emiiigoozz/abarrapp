import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '../shared/storage.service';
import { ApiService } from '../shared/api.service';
import { mensajeError } from '../shared/network.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  private router = inject(Router);
  private storage = inject(StorageService);
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  email = '';
  password = '';
  showPassword = false;
  loading = false;
  errorMsg = '';

  /**
   * Ionic reutiliza esta pantalla al cerrar sesión, así que se prepara cada vez que se entra:
   * el formulario queda vacío (no se queda la contraseña de quien salió) y sin el indicador de carga.
   */
  ionViewWillEnter() {
    // Si quedó una sesión guardada en el dispositivo, se entra directo sin pedir login.
    if (this.storage.get('token')) {
      this.router.navigateByUrl(this.storage.get('tienda_id') ? '/home' : '/tiendas', { replaceUrl: true });
      return;
    }
    this.email = '';
    this.password = '';
    this.showPassword = false;
    this.loading = false;
    this.errorMsg = '';
    this.cdr.detectChanges();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async login() {
    this.errorMsg = '';

    if (!this.email || !this.password) {
      this.errorMsg = 'Escribe tu email y tu contraseña';
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    try {
      const data = await this.api.login(this.email, this.password);

      if (data.success) {
        this.storage.set('token', data.token);
        this.storage.set('user', JSON.stringify(data.user));
        this.router.navigateByUrl('/tiendas');
      } else {
        this.errorMsg = data.message || 'No se pudo iniciar sesión';
      }
    } catch (err: any) {
      console.error('Login error:', err);
      this.errorMsg = mensajeError(err, 'Error al conectar con el servidor');
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

}
