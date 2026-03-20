import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UserStateService {
  userId = signal('');
}
