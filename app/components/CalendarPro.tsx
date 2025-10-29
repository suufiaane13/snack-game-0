import { useState } from 'react';

interface CalendarProProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (start: Date | null, end: Date | null) => void;
}

export default function CalendarPro({ startDate, endDate, onChange }: CalendarProProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selecting, setSelecting] = useState<'start' | 'end' | null>(null);

  // Classe commune pour les boutons de raccourcis
  const presetButtonClass = `px-3 py-1.5 bg-gradient-to-r from-gray-800 to-gray-900 text-white text-xs rounded-lg 
    hover:from-[#E50914]/20 hover:to-red-900/20 hover:border-[#E50914]/50 border border-gray-700
    transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-900/20`;

  // Générer les jours du mois
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Jours vides avant le début du mois
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    // Jours du mois
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  // Navigation mois
  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // Vérifier si une date est dans la plage sélectionnée
  const isInRange = (date: Date) => {
    if (!startDate || !endDate) return false;
    const time = date.getTime();
    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);
    return time >= start && time <= end;
  };

  const isSelected = (date: Date) => {
    if (!startDate && !endDate) return false;
    const time = date.getTime();
    const startTime = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
    const endTime = endDate ? new Date(endDate).setHours(0, 0, 0, 0) : null;
    return time === startTime || time === endTime;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isFuture = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today;
  };

  // Gérer le clic sur une date
  const handleDateClick = (date: Date) => {
    if (isFuture(date)) return;

    if (!startDate || (startDate && endDate)) {
      // Nouvelle sélection
      onChange(date, null);
      setSelecting('end');
    } else {
      // Compléter la sélection
      if (date < startDate) {
        onChange(date, startDate);
      } else {
        onChange(startDate, date);
      }
      setSelecting(null);
    }
  };

  // Presets rapides
  const handlePreset = (preset: number | 'yesterday' | 'week' | 'lastWeek' | 'month' | 'quarter' | 'reset' | 'Q1' | 'Q2' | 'Q3' | 'Q4') => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (preset === 'reset') {
      onChange(null, null);
      setSelecting(null);
      return;
    }

    // Hier
    if (preset === 'yesterday') {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const yesterdayEnd = new Date(yesterday);
      yesterdayEnd.setHours(23, 59, 59, 999);
      onChange(yesterday, yesterdayEnd);
      setSelecting(null);
      return;
    }

    // Cette semaine (Lundi à aujourd'hui)
    if (preset === 'week') {
      const dayOfWeek = today.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Si dimanche, reculer de 6 jours
      const monday = new Date(today);
      monday.setDate(monday.getDate() + mondayOffset);
      monday.setHours(0, 0, 0, 0);
      onChange(monday, today);
      setSelecting(null);
      return;
    }

    // Semaine dernière (Lundi à Dimanche)
    if (preset === 'lastWeek') {
      const dayOfWeek = today.getDay();
      const lastMondayOffset = dayOfWeek === 0 ? -13 : -6 - dayOfWeek;
      const lastMonday = new Date(today);
      lastMonday.setDate(lastMonday.getDate() + lastMondayOffset);
      lastMonday.setHours(0, 0, 0, 0);
      const lastSunday = new Date(lastMonday);
      lastSunday.setDate(lastSunday.getDate() + 6);
      lastSunday.setHours(23, 59, 59, 999);
      onChange(lastMonday, lastSunday);
      setSelecting(null);
      return;
    }

    // Mois en cours
    if (preset === 'month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      firstDay.setHours(0, 0, 0, 0);
      onChange(firstDay, today);
      setSelecting(null);
      return;
    }

    // Trimestres
    if (preset === 'Q1' || preset === 'Q2' || preset === 'Q3' || preset === 'Q4') {
      const year = today.getFullYear();
      const quarters = {
        Q1: { start: new Date(year, 0, 1), end: new Date(year, 2, 31) },
        Q2: { start: new Date(year, 3, 1), end: new Date(year, 5, 30) },
        Q3: { start: new Date(year, 6, 1), end: new Date(year, 8, 30) },
        Q4: { start: new Date(year, 9, 1), end: new Date(year, 11, 31) }
      };
      const quarter = quarters[preset];
      quarter.start.setHours(0, 0, 0, 0);
      quarter.end.setHours(23, 59, 59, 999);
      // Ne pas dépasser aujourd'hui
      const endDate = quarter.end > today ? today : quarter.end;
      onChange(quarter.start, endDate);
      setSelecting(null);
      return;
    }

    // Nombre de jours
    if (typeof preset === 'number') {
      const start = new Date(today);
      start.setDate(start.getDate() - preset);
      start.setHours(0, 0, 0, 0);
      onChange(start, today);
      setSelecting(null);
    }
  };

  // Format d'affichage de la période
  const formatRange = () => {
    if (!startDate && !endDate) return null;

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    };

    if (startDate && endDate) {
      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      return {
        text: `Du ${formatDate(startDate)} au ${formatDate(endDate)}`,
        days: days + 1
      };
    }

    if (startDate) {
      return {
        text: `À partir du ${formatDate(startDate)}`,
        days: null
      };
    }

    return null;
  };

  const rangeInfo = formatRange();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête avec navigation */}
      <div className="flex items-center justify-between mb-2 animate-slide-in-up">
        <button
          onClick={previousMonth}
          className="p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700
                   hover:from-[#E50914]/20 hover:to-red-900/20 hover:border-[#E50914]/50
                   transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-red-900/20 group
                   btn-hover-shine active:scale-95"
          type="button"
        >
          <svg className="w-5 h-5 text-gray-400 group-hover:text-[#E50914] transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-red-100 to-white animate-pulse-glow">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>

        <button
          onClick={nextMonth}
          className="p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700
                   hover:from-[#E50914]/20 hover:to-red-900/20 hover:border-[#E50914]/50
                   transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-red-900/20 group
                   btn-hover-shine active:scale-95"
          type="button"
        >
          <svg className="w-5 h-5 text-gray-400 group-hover:text-[#E50914] transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Jours de la semaine */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map((day, index) => (
          <div 
            key={day} 
            className={`text-center text-xs font-bold py-2 rounded-lg transition-all duration-300
                      ${index === 0 || index === 6 
                        ? 'text-red-400 bg-gradient-to-br from-red-900/20 to-red-950/20' 
                        : 'text-gray-400 bg-gray-800/30'}`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendrier */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const selected = isSelected(date);
          const inRange = isInRange(date);
          const today = isToday(date);
          const future = isFuture(date);

          return (
            <button
              key={date.toISOString()}
              onClick={() => handleDateClick(date)}
              disabled={future}
              type="button"
              className={`
                relative aspect-square rounded-lg flex items-center justify-center text-sm font-medium 
                transition-all duration-300 ease-out overflow-hidden group
                ${future 
                  ? 'text-gray-600 cursor-not-allowed opacity-40' 
                  : 'hover:scale-110 hover:shadow-lg cursor-pointer'}
                ${selected 
                  ? 'bg-gradient-to-br from-[#E50914] via-red-600 to-red-700 text-white font-bold shadow-xl shadow-[#E50914]/50 scale-105 z-10' 
                  : inRange 
                    ? 'bg-gradient-to-br from-[#E50914]/30 to-red-900/30 text-red-300 border border-[#E50914]/30' 
                    : 'text-gray-300 hover:bg-gradient-to-br hover:from-gray-700 hover:to-gray-800'}
                ${today && !selected && !inRange ? 'ring-2 ring-[#E50914] ring-offset-2 ring-offset-gray-900' : ''}
              `}
            >
              {/* Effet de brillance au survol */}
              {!future && !selected && (
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/0 group-hover:from-white/10 group-hover:via-white/5 group-hover:to-white/0 transition-all duration-300 rounded-lg"></div>
              )}
              
              {/* Effet de pulsation pour les dates sélectionnées */}
              {selected && (
                <div className="absolute inset-0 bg-[#E50914] rounded-lg animate-ping opacity-20"></div>
              )}
              
              <span className="relative z-10">{date.getDate()}</span>
            </button>
          );
        })}
      </div>

      {/* Presets rapides */}
      <div className="pt-4 border-t border-gray-700/50 space-y-4">
        <p className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">⚡ Raccourcis rapides</p>
        
        {/* Raccourcis courts */}
        <div>
          <p className="text-xs text-gray-500 mb-2 font-medium">Récent</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handlePreset('yesterday')} className={presetButtonClass}>
              📅 Hier
            </button>
            <button type="button" onClick={() => handlePreset(7)} className={presetButtonClass}>
              7 derniers jours
            </button>
            <button type="button" onClick={() => handlePreset(30)} className={presetButtonClass}>
              30 derniers jours
            </button>
            <button type="button" onClick={() => handlePreset(90)} className={presetButtonClass}>
              3 mois
            </button>
            <button type="button" onClick={() => handlePreset(180)} className={presetButtonClass}>
              6 mois
            </button>
          </div>
        </div>

        {/* Périodes fixes */}
        <div>
          <p className="text-xs text-gray-500 mb-2 font-medium">Périodes</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handlePreset('week')} className={presetButtonClass}>
              📆 Cette semaine
            </button>
            <button type="button" onClick={() => handlePreset('lastWeek')} className={presetButtonClass}>
              📆 Semaine dernière
            </button>
            <button type="button" onClick={() => handlePreset('month')} className={presetButtonClass}>
              📅 Mois en cours
            </button>
          </div>
        </div>

        {/* Trimestres */}
        <div>
          <p className="text-xs text-gray-500 mb-2 font-medium">Trimestres {new Date().getFullYear()}</p>
          <div className="grid grid-cols-4 gap-2">
            <button type="button" onClick={() => handlePreset('Q1')} className={presetButtonClass}>Q1</button>
            <button type="button" onClick={() => handlePreset('Q2')} className={presetButtonClass}>Q2</button>
            <button type="button" onClick={() => handlePreset('Q3')} className={presetButtonClass}>Q3</button>
            <button type="button" onClick={() => handlePreset('Q4')} className={presetButtonClass}>Q4</button>
          </div>
        </div>

        {/* Bouton réinitialiser */}
        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => handlePreset('reset')}
            className="w-full px-4 py-2 bg-gradient-to-r from-[#E50914] to-red-700 text-white text-sm rounded-lg 
                     hover:from-red-600 hover:to-red-800 shadow-md shadow-red-900/30
                     transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-red-900/50
                     border border-red-600 font-semibold"
          >
            🔄 Réinitialiser la sélection
          </button>
        )}
      </div>

      {/* Info sur la sélection */}
      {rangeInfo && (
        <div className="relative overflow-hidden bg-gradient-to-br from-red-900/40 via-[#E50914]/30 to-red-950/40 border border-red-700/50 rounded-lg p-4 backdrop-blur-sm animate-scale-in">
          {/* Effet de brillance animé */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
          
          <div className="relative flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E50914] to-red-700 flex items-center justify-center shadow-lg shadow-red-900/50">
                <span className="text-xl">📅</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-300 mb-1">Période sélectionnée</p>
              <p className="text-white font-medium">{rangeInfo.text}</p>
              {rangeInfo.days !== null && (
                <p className="text-xs text-red-400 mt-1">
                  📊 {rangeInfo.days} jour{rangeInfo.days > 1 ? 's' : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Légende */}
      <div className="flex items-center gap-4 text-xs text-gray-400 pt-2 border-t border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded border-2 border-[#E50914]"></div>
          <span>Aujourd'hui</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-br from-[#E50914] to-red-700 shadow-sm shadow-red-500/50"></div>
          <span>Sélectionné</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-[#E50914]/30"></div>
          <span>Dans la plage</span>
        </div>
      </div>
    </div>
  );
}

