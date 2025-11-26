import React from 'react';
// @google/genai-codelab-fix: Remove .ts extension from import
import { SalesChannel } from '@/lib/types';
// @google/genai-codelab-fix: Remove .tsx extension from import
import { GoogleAdsLogo, MetaLogo, UsersIcon, TrendingUpIcon, MousePointerIcon } from './icons';

interface ChannelBadgeProps {
    channel: SalesChannel;
    showText?: boolean;
}

const channelConfig: Record<SalesChannel, { name: string; icon: React.ReactNode; color: string; bgColor: string; textColor: string; }> = {
    google: { name: 'Google Ads', icon: <GoogleAdsLogo />, color: 'text-channel-google', bgColor: 'bg-channel-google/10', textColor: 'text-channel-google' },
    meta: { name: 'Meta Ads', icon: <MetaLogo className="fill-current" />, color: 'text-channel-meta', bgColor: 'bg-channel-meta/10', textColor: 'text-channel-meta' },
    affiliate: { name: 'Afiliados', icon: <UsersIcon />, color: 'text-channel-affiliate', bgColor: 'bg-channel-affiliate/10', textColor: 'text-channel-affiliate' },
    organic: { name: 'Orgânico', icon: <TrendingUpIcon />, color: 'text-channel-organic', bgColor: 'bg-channel-organic/10', textColor: 'text-channel-organic' },
    direct: { name: 'Direto', icon: <MousePointerIcon />, color: 'text-channel-direct', bgColor: 'bg-channel-direct/10', textColor: 'text-channel-direct' },
};

const ChannelBadge: React.FC<ChannelBadgeProps> = ({ channel, showText = true }) => {
    const config = channelConfig[channel];
    if (!config) return null;

    return (
        <div className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 ${config.bgColor}`}>
            <div className={`w-4 h-4 ${config.color}`}>
                {config.icon}
            </div>
            {showText && <span className={`text-sm font-semibold ${config.textColor}`}>{config.name}</span>}
        </div>
    );
};

export default ChannelBadge;