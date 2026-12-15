export interface Tender {
    id: number;
    acheteur_public: string;
    date_pub: string;
    type: string;
    objet: string;
    echeance: string;
    company: Company;
}
export interface Company {
    id: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    managed_by: number;
    created_by: number;
}
