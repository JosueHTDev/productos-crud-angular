import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  tabActivo: 'productos' | 'categorias' = 'productos';

  cambiarTab(tab: 'productos' | 'categorias'): void {
    this.tabActivo = tab;
  }
}
