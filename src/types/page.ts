export interface BasePageConfig {
    type: 'about' | 'publication' | 'card' | 'text' | 'contact';
    title: string;
    description?: string;
}

export interface PublicationPageConfig extends BasePageConfig {
    type: 'publication';
    source: string;
}

export interface TextPageConfig extends BasePageConfig {
    type: 'text';
    source: string;
    pdf?: {
        enabled: boolean;
        source: string;
        title: string;
    };
}

export interface ContactPageConfig extends BasePageConfig {
    type: 'contact';
    hobbies_title: string;
    hobbies: {
        icon: 'music' | 'go' | 'gaming';
        title: string;
        description: string;
    }[];
    email: {
        title: string;
        addresses?: string[];
        items?: { address: string; label?: string }[];
    };
    office: { title: string; text: string };
    address: { title: string; text: string };
}

export interface CardItem {
    title: string;
    award_type?: 'competition' | 'honor';
    subtitle?: string;
    date?: string;
    content?: string;
    tags?: string[];
    link?: string;
    image?: string;
}

export interface MentorshipConfig {
    title: string;
    label: string;
    students: CardItem[];
}

export interface InvitedTalksConfig {
    title: string;
    items: {
        title: string;
        venue: string;
        location: string;
        date: string;
    }[];
}

export interface CardPageConfig extends BasePageConfig {
    type: 'card';
    mentorship?: MentorshipConfig;
    invited_talks?: InvitedTalksConfig;
    layout?: 'list' | 'awards';
    items: CardItem[];
}
