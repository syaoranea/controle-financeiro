import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { UserStateService } from './services/user-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styles: [`:host { display: block; width: 100%; min-height: 100vh; }`]
})
export class AppComponent implements OnInit {
  @Input() userId = '';
  private userState = inject(UserStateService);
  title = 'controle-financeiro-ng';

  ngOnInit() {
    if (this.userId) {
      this.userState.userId.set(this.userId);
    }
  }
}
