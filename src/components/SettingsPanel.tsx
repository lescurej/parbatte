import { useRef, useState, type ChangeEvent } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useBoatSettings } from "../context/useBoatSettings";
import { useI18n } from "../i18n/useI18n";
import type { TranslationKey } from "../i18n/translations";
import { compressBoatPhoto } from "../utils/boatPhoto";

function parseOptionalNumber(value: string): number | null {
  if (value.trim() === "") {
    return null;
  }

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatOptionalNumber(value: number | null): string {
  return value === null ? "" : String(value);
}

function getPhotoErrorKey(error: unknown): TranslationKey {
  if (error instanceof Error && error.message === "invalid") {
    return "settings.photoInvalid";
  }

  return "settings.photoFailed";
}

export default function SettingsPanel() {
  const { t } = useI18n();
  const { settings, updateSettings } = useBoatSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoErrorKey, setPhotoErrorKey] = useState<TranslationKey | null>(null);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);

  const handlePhotoSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setPhotoErrorKey(null);
    setIsCompressingPhoto(true);

    try {
      const photo = await compressBoatPhoto(file);
      updateSettings({ photo });
    } catch (error) {
      setPhotoErrorKey(getPhotoErrorKey(error));
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const handlePhotoRemove = () => {
    setPhotoErrorKey(null);
    updateSettings({ photo: null });
  };

  return (
    <section className="settings-panel">
      <div className="settings-panel-header">
        <h2>{t("settings.title")}</h2>
        <p>{t("settings.subtitle")}</p>
      </div>
      <div className="settings-panel-scroll">
        <form className="settings-form" onSubmit={(event) => event.preventDefault()}>
          <div className="settings-photo">
            <span className="settings-photo-label">{t("settings.photo")}</span>
            <div
              className="settings-photo-frame"
              onClick={
                !settings.photo && !isCompressingPhoto
                  ? () => fileInputRef.current?.click()
                  : undefined
              }
              onKeyDown={
                !settings.photo && !isCompressingPhoto
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }
                  : undefined
              }
              role={!settings.photo ? "button" : undefined}
              tabIndex={!settings.photo && !isCompressingPhoto ? 0 : undefined}
            >
              {settings.photo ? (
                <img
                  className="settings-photo-image"
                  src={settings.photo}
                  alt={settings.name || t("settings.photo")}
                />
              ) : (
                <div className="settings-photo-empty">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="13" r="3.25" stroke="currentColor" strokeWidth="1.75" />
                  </svg>
                </div>
              )}
              <div className="settings-photo-toolbar">
                <button
                  type="button"
                  className="settings-photo-tool"
                  disabled={isCompressingPhoto}
                  aria-label={
                    isCompressingPhoto
                      ? t("settings.photoCompressing")
                      : settings.photo
                        ? t("settings.photoChange")
                        : t("settings.photoUpload")
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="13" r="3.25" stroke="currentColor" strokeWidth="1.75" />
                  </svg>
                </button>
                {settings.photo ? (
                  <button
                    type="button"
                    className="settings-photo-tool settings-photo-tool-danger"
                    disabled={isCompressingPhoto}
                    aria-label={t("settings.photoRemove")}
                    onClick={(event) => {
                      event.stopPropagation();
                      handlePhotoRemove();
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M18 6 6 18M6 6l12 12"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                ) : null}
              </div>
              {isCompressingPhoto ? (
                <div className="settings-photo-loading">{t("settings.photoCompressing")}</div>
              ) : null}
            </div>
            {photoErrorKey ? <p className="settings-photo-error">{t(photoErrorKey)}</p> : null}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="settings-photo-input"
              onChange={handlePhotoSelect}
            />
          </div>
          <label className="settings-field">
            <span>{t("settings.name")}</span>
            <input
              type="text"
              value={settings.name}
              autoComplete="organization"
              onChange={(event) => updateSettings({ name: event.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>{t("settings.phone")}</span>
            <input
              type="tel"
              value={settings.phone}
              autoComplete="tel"
              onChange={(event) => updateSettings({ phone: event.target.value })}
            />
          </label>
          <div className="settings-dimensions">
            <label className="settings-field">
              <span>{t("settings.airDraft")}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={formatOptionalNumber(settings.airDraft)}
                onChange={(event) =>
                  updateSettings({ airDraft: parseOptionalNumber(event.target.value) })
                }
              />
            </label>
            <label className="settings-field">
              <span>{t("settings.waterDraft")}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={formatOptionalNumber(settings.waterDraft)}
                onChange={(event) =>
                  updateSettings({ waterDraft: parseOptionalNumber(event.target.value) })
                }
              />
            </label>
            <label className="settings-field">
              <span>{t("settings.weight")}</span>
              <input
                type="number"
                min="0"
                step="0.1"
                inputMode="decimal"
                value={formatOptionalNumber(settings.weight)}
                onChange={(event) =>
                  updateSettings({ weight: parseOptionalNumber(event.target.value) })
                }
              />
            </label>
            <label className="settings-field">
              <span>{t("settings.width")}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={formatOptionalNumber(settings.width)}
                onChange={(event) =>
                  updateSettings({ width: parseOptionalNumber(event.target.value) })
                }
              />
            </label>
            <label className="settings-field">
              <span>{t("settings.length")}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={formatOptionalNumber(settings.length)}
                onChange={(event) =>
                  updateSettings({ length: parseOptionalNumber(event.target.value) })
                }
              />
            </label>
          </div>
          <LanguageSwitcher />
        </form>
      </div>
    </section>
  );
}
