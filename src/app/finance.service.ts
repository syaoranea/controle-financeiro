import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';

export interface Transaction {
    id?: string;
    sk?: string;
    amount: number;
    description: string;
    category: string;
    subcategory?: string;
    isCredit?: boolean;
    transactionType: 'expense' | 'income';
    date?: string;
}

@Injectable({
    providedIn: 'root'
})
export class FinanceService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/finance/transactions`;

    private transactionsSubject = new BehaviorSubject<Transaction[]>([]);
    transactions$ = this.transactionsSubject.asObservable();

    async loadTransactions(): Promise<Transaction[]> {
        try {
            const data = await firstValueFrom(this.http.get<Transaction[]>(this.apiUrl));
            this.transactionsSubject.next(data);
            return data;
        } catch (error) {
            console.error('Error loading transactions', error);
            return [];
        }
    }

    async addTransaction(transaction: Transaction): Promise<Transaction> {
        const data = await firstValueFrom(this.http.post<Transaction>(this.apiUrl, transaction));
        const current = this.transactionsSubject.value;
        this.transactionsSubject.next([data, ...current]);
        return data;
    }

    async deleteTransaction(sk: string): Promise<void> {
        await firstValueFrom(this.http.delete(`${this.apiUrl}/${sk}`));
        const current = this.transactionsSubject.value;
        this.transactionsSubject.next(current.filter(t => t.sk !== sk));
    }
}
