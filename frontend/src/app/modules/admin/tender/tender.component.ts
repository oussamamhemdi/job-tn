import { Component, ViewEncapsulation, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEditTenderComponent } from './add-edit-tender/add-edit-tender.component';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { Tender } from './tender.model';
import { TenderService } from './tender.service';
import { MatTableDataSource } from '@angular/material/table';
import { TenderDataService } from './shared/tender-data.service';
@Component({
    selector: 'tender',
    templateUrl: './tender.component.html',
    encapsulation: ViewEncapsulation.None,
})
export class TenderComponent {
    searchInputControl: UntypedFormControl = new UntypedFormControl();
    searchControl: UntypedFormControl = new UntypedFormControl();
    isLoading: boolean = false;
    tenders: Tender[] = [];
    filteredTender: Tender[] = [];
    selectedTender: Tender;
    dataSource: MatTableDataSource<Tender>;
    searchQuery: string = '';
    searchResults: Tender[];
    @Input() minLength: number = 2;
    currentPage = 1;
    itemsPerPage = 10;

    constructor(
        private _dialog: MatDialog,
        private _formBuilder: UntypedFormBuilder,
        private router: Router,
        private _tenderservice: TenderService,
        private _fuseConfirmationService: FuseConfirmationService,
        private tenderDataService: TenderDataService
    ) {}

    openAddEditStore() {
        this._dialog.open(AddEditTenderComponent);
    }

    ngOnInit(query: string): void {
        this.tenderDataService.currentTenders.subscribe((tenders: Tender[]) => {
            this.tenders = tenders;
            this.dataSource = new MatTableDataSource<Tender>(this.tenders);
            this.get(query);
        });
    }

    get(query: string) {
        console.log('clicked');
        // Call the getUsersWithAuthorization method to fetch users with authentication
        const token = localStorage.getItem('token'); // Retrieve the token from storage
        this._tenderservice.getOffreWithAuthorization(token, query).subscribe(
            (res) => {
                this.tenders = res;
                console.log(res);
            },
            (error) => {
                // Handle the error here
                console.error(error);
            }
        );
    }
    nextPage() {
        const totalPages = this.getTotalPages();
        if (this.currentPage < totalPages) {
            this.currentPage++;
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
        }
    }

    getTotalPages(): number {
        return Math.ceil(this.tenders.length / this.itemsPerPage);
    }
    getPagedTenders(): any[] {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return this.tenders.slice(startIndex, endIndex);
    }

    search(query: string): void {
        console.log('Search query:', query);
        this.searchQuery = query; // Store the search query in the component
        if (query && query.length >= this.minLength) {
            this._tenderservice.searchTenders(query).subscribe(
                (results: Tender[]) => {
                    console.log('Search results:', results);
                    const filteredResults = results.filter((tender) =>
                        tender.acheteur_public
                            .toLowerCase()
                            .includes(query.toLowerCase())
                    );
                    this.tenders = filteredResults; // Update the users array with filtered results
                    this.dataSource = new MatTableDataSource<Tender>(
                        this.tenders
                    ); // Update the data source for the table
                },
                (error: any) => {
                    console.error('Error searching users:', error);
                }
            );
        } else {
            // Clear search results
            this.tenders = []; // Or you can restore the original users array here
            this.dataSource = new MatTableDataSource<Tender>(this.tenders); // Update the data source for the table
        }
    }
    fetchCompanyNames() {
        const token = localStorage.getItem('token');
        for (const tender of this.tenders) {
            this._tenderservice.getCompanyById(tender.company.id, token).subscribe(
                (company) => {
                    tender.company.name = company.name;
                },
                (error) => {
                    console.log('Error fetching company details:', error);
                }
            );
        }
    }

    deleteSelectedTender(): void {
        const confirmation = this._fuseConfirmationService.open({
            title: 'Delete User',
            message:
                'Are you sure you want to remove this call offre? This action cannot be undone!',
            actions: {
                confirm: {
                    label: 'Delete',
                },
            },
        });

        confirmation.afterClosed().subscribe((result) => {
            if (result === 'confirmed') {
                const tenderId = this.selectedTender?.id; // Assign the ID of the selected user

                if (tenderId) {
                    this._tenderservice.deleteTender(tenderId).subscribe(
                        () => {
                            const index = this.tenders.findIndex(
                                (tender) => tender.id === tenderId
                            );
                            if (index !== -1) {
                                this.tenders.splice(index, 1);
                                // Update the user list in the shared service
                                this.tenderDataService.updateTenders(
                                    this.tenders
                                );
                            } else {
                                console.error(
                                    `User with id ${tenderId} not found in the users list`
                                );
                            }
                        },
                        (error) => {
                            console.error('Error deleting user:', error);
                            // Handle the error accordingly
                        }
                    );
                } else {
                    console.error('No user selected');
                }
            }
        });
    }
    selectTender(tender: Tender): void {
        this.selectedTender = tender;
    }
}
