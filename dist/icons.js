const icons={
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3.3"/>',
 play:'<path fill="currentColor" d="M6 4.3 19 12 6 19.7Z"/>',
 skip:'<path fill="currentColor" d="M4 5.4 14.5 12 4 18.6Z"/><path d="M19 5v14" stroke-width="3"/>',
 muscle:'<path d="M6.7 14.9a6.6 6.6 0 0 1 4.9-2.2 4.5 4.5 0 0 1 8.6.1c1.2 2.5.4 5-2.4 6.4-2.9 1.4-7.7 1.5-11.6.4C3 18.6 2.3 17 3.1 14l2.8-9.2c.3-1 1.1-1.7 2.1-1.7h3l1.6 3.4-2.2 1.6L9 7.3l-.2 2.3.7 3.4M11.6 12.7l1.9.5"/>',

bar:'<path d="M2 12h2m4 0h8m4 0h2M4 7v10M7.7 4.5v15M20 7v10m-3.7-12.5v15"/>',
history:'<path d="M3 5v5h5M3.3 10a9 9 0 1 1 1.8 8M12 7.2v5l3.5 2"/>',
chart:'<path d="M3.5 3.5v16h17M7 14l4-5 3.5 3L21 5.2"/>',
settings:'<path d="m9.6 3.3.6-1.2h3.6l.6 1.2.4 1.3 2.4 1.3 1.4-.3 1.2-.1 1.8 3-1 1.2-.9 1.1v2.4l.9 1.1 1 1.2-1.8 3-1.2-.1-1.4-.3-2.4 1.3-.4 1.3-.6 1.2h-3.6l-.6-1.2-.4-1.3-2.4-1.3-1.4.3-1.2.1-1.8-3 1-1.2.9-1.1v-2.4l-.9-1.1-1-1.2 1.8-3 1.2.1 1.4.3 2.4-1.3z"/><circle cx="12" cy="12" r="3.4"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M4.5 12h15M12 4.5v15"/>',
down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
reset:'<path d="M4.2 4v5.2h5.2M4.3 9a8.2 8.2 0 1 1 0 6"/>',
undo:'<path d="m9.5 5-6 6 6 6M4 11h9.5c4.7 0 7 2.1 7 7.2"/>',
trophy:'<path d="M6 5H2.8c.1 5.5 1.7 7.8 6.1 7.8M18 5h3.2c-.1 5.5-1.7 7.8-6.1 7.8M12 14v4.4m-4 2h8m-6-1.5h4"/><path d="M6.1 3.1h11.8c0 6.9-1.1 11.3-5.9 11.3S6.1 10 6.1 3.1Z"/>',
check:'<path d="m4 13 5 5 11-12"/>',
trash:'<path d="M3.5 6H21M8.8 6V3.4h6.4V6M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
edit:'<path d="m3.5 20.5 4.7-1.3L20 7.4a1.8 1.8 0 0 0 0-2.5l-.9-.9a1.8 1.8 0 0 0-2.5 0L4.8 15.8zM14 6.6l3.4 3.4"/>',
save:'<path d="M4 9v11h16V9M8 4h8m-8 9h8M12 4v9"/>',
copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>',
};
export const icon=name=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
