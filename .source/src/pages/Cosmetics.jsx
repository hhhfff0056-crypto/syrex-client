import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Backpack, Check, Crown, Feather, PawPrint,
  RefreshCcw, Save, ShieldCheck, Sparkles, X
} from 'lucide-react';
import { cosmeticsRequest } from '../services/cosmeticsApi';
import { cosmeticSections } from '../data/syrexCosmetics';
import './Cosmetics.css';

// Categories and IDs come directly from the current bundled client catalog.
const categoryIcons = {
  wings: Feather,
  hat: Crown,
  mask: ShieldCheck,
  bodywear: Backpack,
  pet: PawPrint,
  ears: Sparkles,
  tail: Sparkles,
  head: Sparkles,
  paws: PawPrint,
  stockings: ShieldCheck
};

const tabs = cosmeticSections.map(section => ({
  key: section.key,
  title: section.title,
  Icon: categoryIcons[section.key] || Sparkles
}));

const gallery = Object.fromEntries(tabs.map(tab => {
  const source = cosmeticSections.find(section => section.key === tab.key);
  return [tab.key, source?.options || []];
}));

export default function Cosmetics() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('wings');
  const [equipped, setEquipped] = useState({});
  const [linked, setLinked] = useState(false);
  const [playerUuid, setPlayerUuid] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const reload = async () => {
    setLoading(true);
    setError('');
    try {
      const state = await cosmeticsRequest('mine');
      setEquipped(state.equipped || {});
      setLinked(Boolean(state.linked));
      setPlayerUuid(state.playerUuid || '');
      setDirty(false);
      setNotice('');
    } catch (err) {
      setError(err.message || 'Не удалось загрузить косметику.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  const choose = (key, id) => {
    if (saving || loading) return;
    setEquipped(old => {
      const next = { ...old };
      if (id === null) delete next[key];
      else next[key] = id;
      return next;
    });
    setDirty(true);
    setNotice('');
  };

  const save = async () => {
    if (saving || loading || !dirty) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const result = await cosmeticsRequest('save', { equipped });
      setEquipped(result.equipped || {});
      setDirty(false);
      setNotice('Косметика сохранена на сервере Syrex. Игроки с клиентом увидят её после синхронизации.');
    } catch (err) {
      setError(err.message || 'Не удалось сохранить выбор.');
    } finally {
      setSaving(false);
    }
  };

  const currentTab = tabs.find(tab => tab.key === activeTab) || tabs[0];
  const currentItems = gallery[activeTab] || [];
  const selectedId = equipped[activeTab];
  const selectedOption = currentItems.find(item => item.id === selectedId);
  const ItemIcon = currentTab.Icon;

  return (
    <main className="syrex-cosmetics">
      <div className="syrex-cosmetics-wrap">
        <button type="button" className="syrex-cosmetics-back" onClick={() => navigate('/profile')}>
          <ArrowLeft size={17} /> Назад в профиль
        </button>

        <header className="syrex-cosmetics-head">
          <div className="syrex-cosmetics-icon"><Sparkles size={29}/></div>
          <div>
            <h1>Моя косметика</h1>
            <p>Косметика синхронизируется с модулем Globals в Syrex через сервер сайта</p>
          </div>
        </header>

        <div className="syrex-cosmetics-note">
          <ShieldCheck size={20}/>
          <span>
            {linked
              ? 'Minecraft UUID подтверждён. Твои предметы могут видеть другие игроки с Syrex.'
              : 'Для отображения другим игрокам нужно привязать Minecraft UUID в клиенте с действующей онлайн-сессией.'}
            {playerUuid && <small>Minecraft UUID: {playerUuid}</small>}
          </span>
        </div>

        <nav className="syrex-cosmetics-tabs" aria-label="Категории косметики">
          {tabs.map(({ key, title, Icon }) => (
            <button
              key={key}
              type="button"
              className={'syrex-cosmetics-tab' + (activeTab === key ? ' is-current' : '')}
              onClick={() => setActiveTab(key)}
              aria-current={activeTab === key ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{title}</span>
              {equipped[key] != null && <span className="syrex-cosmetics-dot" aria-label="Выбрано" />}
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="syrex-cosmetics-loading" role="status">Загружаем твою косметику…</div>
        ) : (
          <>
            <div className="syrex-gallery-heading">
              <div>
                <h2>{currentTab.title}</h2>
                <p>{currentItems.length} вариантов из актуального каталога Syrex</p>
              </div>
              <button
                type="button"
                className="syrex-cosmetics-clear"
                onClick={() => choose(activeTab, null)}
                disabled={saving || selectedId == null}
              >
                <X size={16} /> Снять
              </button>
            </div>

            <div className="syrex-gallery-grid">
              {currentItems.map(item => {
                const selected = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={'syrex-gallery-card' + (selected ? ' is-equipped' : '')}
                    onClick={() => choose(activeTab, item.id)}
                    disabled={saving}
                    aria-pressed={selected}
                    title={'Примерить: ' + item.name}
                  >
                    <div className="syrex-gallery-media">
                      <div
                        className="syrex-gallery-preview"
                        role="img"
                        aria-label={'Категория косметики: ' + currentTab.title}
                      >
                        <ItemIcon size={45} strokeWidth={1.35} />
                      </div>
                      {selected && <span className="syrex-gallery-selected"><Check size={13}/> Надето</span>}
                    </div>
                    <div className="syrex-gallery-card-footer">
                      <span className="syrex-gallery-card-name">{item.name}</span>
                      <small>ID {item.id}</small>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="syrex-gallery-selection" aria-live="polite">
              <span className="syrex-gallery-selection-label">Сейчас выбрано</span>
              <strong>{selectedOption?.name || (selectedId == null ? 'Без косметики' : 'Предмет #' + selectedId)}</strong>
              {dirty && <span className="syrex-gallery-unsaved">Есть несохранённые изменения</span>}
            </div>

            <div className="syrex-cosmetics-actions">
              <button type="button" className="syrex-cosmetics-primary" onClick={save} disabled={saving || !dirty}>
                <Save size={17}/>{saving ? 'Сохраняем…' : 'Сохранить изменения'}
              </button>
              <button type="button" className="syrex-cosmetics-secondary" onClick={reload} disabled={saving}>
                <RefreshCcw size={16}/> Обновить
              </button>
            </div>
          </>
        )}
        {error && <p className="syrex-cosmetics-error" role="alert">{error}</p>}
        {notice && <p className="syrex-cosmetics-success" role="status">{notice}</p>}
        <p className="syrex-cosmetics-foot">
          Каталог синхронизирован с текущими ресурсами клиента Syrex 1.21.11. Косметика синхронизируется через аккаунт и отображается другим игрокам только с совместимым клиентом.
        </p>
      </div>
    </main>
  );
}
