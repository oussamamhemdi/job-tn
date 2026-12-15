/* tslint:disable:max-line-length */
import { FuseNavigationItem } from '@fuse/components/navigation';

export const defaultNavigation: FuseNavigationItem[] = [

    {
        id   : 'users',
        title: 'User',
        type : 'basic',
        icon : 'heroicons_outline:user',
        link : '/user'

            },
            {
    id   : 'role',
    title: 'Roles',
    type : 'basic',
    link : '/role',
  },


    {
        id   : 'company',
        title: 'Companies',
        type : 'basic',
        icon : 'heroicons_outline:chart-bar',
        link : '/company'
    },
    {
        id   : 'keywords',
        title: 'keywords',
        type : 'basic',
        icon : 'heroicons_outline:key',
        link : '/keywords'
    },
    {
        id: 'call_offres',
        title: 'call offres',
        type: 'basic',
        icon: 'heroicons_outline:phone',
        link: '/tender'
    },

];
export const compactNavigation: FuseNavigationItem[] = [
    {
        id   : 'user',
        title: 'user',
        type : 'basic',
        icon : 'heroicons_outline:chart-pie',
        link : '/user'
    }
];
export const futuristicNavigation: FuseNavigationItem[] = [
    {
        id   : 'user',
        title: 'user',
        type : 'basic',
        icon : 'heroicons_outline:chart-pie',
        link : '/user'
    }
];
export const horizontalNavigation: FuseNavigationItem[] = [
    {
        id   : 'user',
        title: 'user',
        type : 'basic',
        icon : 'heroicons_outline:chart-pie',
        link : '/user'
    }
];
