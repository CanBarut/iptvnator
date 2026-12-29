import { useLayoutEffect } from 'preact/hooks';
import { restoreFocus } from '@iptvnator/tv/ui';
import type { RefObject } from 'preact';
import type { VodSequence } from './use-vod-sequence';
import { mediaTitle } from '@iptvnator/tv/util';
import type { TvModel } from './use-tv';
import type { useLiveOverlay } from './live-overlay';
import type { useSeriesDetails } from './use-series-details';
import {
    PlayerButton,
    PlayerEpisodes,
    PlayerSeek,
    playerVerticalFocus,
} from './player-bar';
import { useAudioTracks } from './use-audio-tracks';
import { UpNextCard, useUpNext } from './up-next-card';
import type { usePlayerControls } from './player-controls';
import {
    isProgressSaveNoticeFocused,
    ProgressSaveNotice,
} from './progress-save-notice';

export function NativePlayerView({
    tv,
    video,
    controls,
    overlay,
    seriesDetails,
    back,
    openPlaylist,
    vod,
    previousChannel,
}: {
    tv: TvModel;
    video: RefObject<HTMLVideoElement>;
    controls: ReturnType<typeof usePlayerControls>;
    overlay: ReturnType<typeof useLiveOverlay>;
    seriesDetails: ReturnType<typeof useSeriesDetails>;
    back: () => void;
    openPlaylist: () => void;
    vod: VodSequence;
    previousChannel: { play: () => void; pending: boolean };
}) {
    const current = tv.playing;
    const element = video.current;
    const audio = useAudioTracks(element);
    const hasProgressWarning = !!tv.progressSaveNotice.message;
    const upNext = useUpNext(
        tv,
        video,
        vod,
        !!overlay.panel,
        controls.reveal,
        seriesDetails.busy
    );
    useLayoutEffect(() => {
        if (
            !element?.ended ||
            !vod.next ||
            !tv.fullscreen ||
            isProgressSaveNoticeFocused()
        )
            return;
        let owns = true;
        restoreFocus(
            'player-next',
            '',
            undefined,
            () => owns && !isProgressSaveNoticeFocused()
        );
        return () => {
            owns = false;
        };
    }, [element?.ended, vod.next?.id, tv.fullscreen]);
    const sourceName =
        tv.data.sources.find((source) => source.id === current?.sourceId)
            ?.name ?? 'Source unavailable';
    // Providers often repeat "Series - S01E01 - " in front of the episode name.
    const episodeName =
        current?.kind === 'episode'
            ? current.title.replace(/^.*\bS\d+\s*E\d+\b[\s\-–:.]*/i, '')
            : '';
    const saved = !!current && tv.isFavorite(current);
    // Same action as the Play/Pause button: an ended title starts over.
    const togglePlayback = () =>
        element?.ended && current && current.kind !== 'live'
            ? tv.startOver(current)
            : tv.player.current?.toggle();
    // The visible controls layer sits over the video and receives bare picture clicks.
    const clickPicture = (event: MouseEvent) => {
        if (
            !tv.fullscreen ||
            overlay.panel ||
            !(event.target as Element | null)?.matches?.(
                'video, .player-controls'
            )
        )
            return;
        togglePlayback();
    };
    return (
        <div
            class={`native-player ${tv.fullscreen ? 'fullscreen' : 'preview'}`}
            hidden={!current}
            onClick={clickPicture}
        >
            <video ref={video} playsInline preload="metadata" />
            {tv.fullscreen && upNext.card ? (
                <UpNextCard
                    buttonRef={upNext.buttonRef}
                    card={upNext.card}
                    collapsed={upNext.collapsed}
                    play={upNext.play}
                />
            ) : null}
            {tv.fullscreen ? (
                <div
                    class={`player-controls ${controls.visible || tv.error || hasProgressWarning ? '' : 'dormant'}`}
                    data-controls-idle={
                        !controls.visible && !tv.error ? '' : undefined
                    }
                    hidden={!!overlay.panel}
                    onKeyDown={playerVerticalFocus}
                >
                    <div class="player-top">
                        <button data-focus="player-back" onClick={back}>
                            ← Back
                        </button>
                        {current?.kind === 'live' ? (
                            <div class="actions">
                                {tv.previousChannel ? (
                                    <button
                                        data-focus="player-previous"
                                        disabled={previousChannel.pending}
                                        onClick={previousChannel.play}
                                    >
                                        Previous channel ·{' '}
                                        {tv.previousChannel.title}
                                    </button>
                                ) : null}
                                <button
                                    data-focus="player-channels"
                                    onClick={overlay.openChannels}
                                >
                                    Channels
                                </button>
                                <button
                                    data-focus="player-grid"
                                    onClick={overlay.openGrid}
                                >
                                    TV Guide
                                </button>
                                <button
                                    data-focus="player-guide"
                                    onClick={overlay.openGuide}
                                >
                                    Programme
                                </button>
                            </div>
                        ) : null}
                        {current?.kind === 'live' ? (
                            <span>LIVE TELEVISION</span>
                        ) : current?.kind === 'episode' ? (
                            <PlayerButton
                                icon="info"
                                label={
                                    seriesDetails.busy
                                        ? 'Finding series…'
                                        : 'Series details'
                                }
                                class="tip-below"
                                data-focus="player-series-details"
                                disabled={seriesDetails.busy}
                                onClick={() => void seriesDetails.open(current)}
                            />
                        ) : null}
                    </div>
                    <div class="player-bottom">
                        <span class="eyebrow">
                            {current?.season
                                ? `SEASON ${current.season} · EPISODE ${current.episode}`
                                : 'IPTVNATOR TV'}
                        </span>
                        <h1>{current && mediaTitle(current)}</h1>
                        {episodeName ? <p>{episodeName}</p> : null}
                        {tv.data.sources.length > 1 ? (
                            <p class="player-source-name">{sourceName}</p>
                        ) : null}
                        {element?.ended && current?.kind === 'episode' ? (
                            <p role="status">
                                Episode finished.{' '}
                                {vod.next
                                    ? vod.activating
                                        ? 'Playing the next episode…'
                                        : 'Choose Next episode to continue.'
                                    : vod.busy
                                      ? 'Finding the next episode…'
                                      : vod.failed
                                        ? 'Next episode is unavailable.'
                                        : 'No next episode was supplied.'}
                            </p>
                        ) : null}
                        {current?.kind === 'episode' && vod.failed ? (
                            <button onClick={vod.retry}>
                                Retry next episode
                            </button>
                        ) : null}
                        {current?.kind !== 'live' ? (
                            <PlayerSeek
                                key={current?.id}
                                toggle={togglePlayback}
                                position={element?.currentTime ?? 0}
                                duration={element?.duration ?? 0}
                                seekTo={(seconds) =>
                                    tv.player.current?.seekTo(seconds)
                                }
                            />
                        ) : null}
                        <div class="player-bar">
                            <div class="player-bar-side">
                                {audio.count > 1 ? (
                                    <PlayerButton
                                        icon="audio"
                                        label={`Audio${audio.name ? ` · ${audio.name}` : ''}`}
                                        badge={audio.code}
                                        data-focus="player-audio"
                                        onFocus={controls.reveal}
                                        onClick={audio.next}
                                    />
                                ) : null}
                                <PlayerButton
                                    icon="heart"
                                    label={saved ? 'Saved' : 'Save'}
                                    solid={saved}
                                    class="tv-toggle"
                                    aria-pressed={saved}
                                    onClick={() =>
                                        current && tv.favorite(current)
                                    }
                                />
                                {current?.kind === 'live' ? (
                                    <PlayerButton
                                        icon="list"
                                        label="Go to playlist"
                                        data-focus="player-playlist"
                                        onClick={openPlaylist}
                                    />
                                ) : null}
                            </div>
                            {current?.kind !== 'live' ? (
                                <PlayerButton
                                    icon="back"
                                    label="Back 10 seconds"
                                    badge="10"
                                    onClick={() => tv.player.current?.seek(-10)}
                                />
                            ) : null}
                            <PlayerButton
                                icon={
                                    element?.ended && current?.kind !== 'live'
                                        ? 'replay'
                                        : element?.paused
                                          ? 'play'
                                          : 'pause'
                                }
                                label={
                                    element?.ended && current?.kind !== 'live'
                                        ? 'Watch again'
                                        : element?.paused
                                          ? 'Play'
                                          : 'Pause'
                                }
                                solid={!element?.ended}
                                class="player-main primary"
                                data-focus="player-toggle"
                                onFocus={controls.reveal}
                                onClick={togglePlayback}
                            />
                            {current?.kind !== 'live' ? (
                                <PlayerButton
                                    icon="forward"
                                    label="Forward 10 seconds"
                                    badge="10"
                                    onClick={() => tv.player.current?.seek(10)}
                                />
                            ) : null}
                            <div class="player-bar-side end">
                                <PlayerEpisodes
                                    previous={vod.previous}
                                    next={vod.next}
                                    busy={vod.activating}
                                    ended={!!element?.ended}
                                    play={(direction) =>
                                        void (direction === 'next'
                                            ? vod.playNext()
                                            : vod.playPrevious())
                                    }
                                />
                            </div>
                        </div>
                        {tv.player.current?.restoringPosition ? (
                            <p role="status">Restoring saved position…</p>
                        ) : null}
                        {tv.error ? (
                            <div role="alert" class="error">
                                {tv.error}
                                {tv.errorRetry ? (
                                    <button onClick={tv.errorRetry}>
                                        {tv.errorRetryLabel}
                                    </button>
                                ) : null}
                                <button onClick={() => tv.setError('')}>
                                    Dismiss
                                </button>
                            </div>
                        ) : null}
                        <ProgressSaveNotice
                            notice={tv.progressSaveNotice}
                            focusFallback="player-toggle"
                        />
                    </div>
                </div>
            ) : null}
        </div>
    );
}
