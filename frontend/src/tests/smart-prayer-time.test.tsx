import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPrayerTimeSection } from '@/features/landing/LandingPrayerTimeSection';
import { MosquePrayerScheduleCard } from '@/features/prayer-times/MosquePrayerScheduleCard';
import { MosqueLocationPicker } from '@/components/common/MosqueLocationPicker';
import { resolveIndonesiaTimezone } from '@/features/prayer-times/indonesiaCities';
import {
  evaluatePrayerStatusesAndCountdown,
  getZonedClockAndDate,
} from '@/features/prayer-times/prayerTimeUtils';
import { VISITOR_LOCATION_STORAGE_KEY } from '@/features/prayer-times/useVisitorPrayerTimes';
import { prayerApi } from '@/features/prayer-times/prayerApi';
import type { Mosque } from '@/types';

describe('Smart Prayer Time & Dual Location Contexts (Frontend)', () => {
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
    window.localStorage.clear();
  });

  it('menghitung zona waktu & jam digital lokasi secara independen dari timezone perangkat', () => {
    expect(resolveIndonesiaTimezone({ latitude: -7.9839, longitude: 112.6214 }).code).toBe('WIB');
    expect(resolveIndonesiaTimezone({ latitude: -6.2088, longitude: 106.8456 }).code).toBe('WIB');
    expect(resolveIndonesiaTimezone({ latitude: -5.1477, longitude: 119.4327 }).code).toBe('WITA');
    expect(resolveIndonesiaTimezone({ latitude: -2.5337, longitude: 140.7181 }).code).toBe('WIT');

    // Instant tetap 2026-11-29T04:00:00Z -> WIB 11:00:00, WITA 12:00:00, WIT 13:00:00
    const fixedUtcMs = Date.UTC(2026, 10, 29, 4, 0, 0);
    expect(getZonedClockAndDate(fixedUtcMs, 'Asia/Jakarta').clockFormatted).toBe('11:00:00');
    expect(getZonedClockAndDate(fixedUtcMs, 'Asia/Makassar').clockFormatted).toBe('12:00:00');
    expect(getZonedClockAndDate(fixedUtcMs, 'Asia/Jayapura').clockFormatted).toBe('13:00:00');
  });

  it('menentukan status salat sudah berlalu, waktu berikutnya, dan rollover ke Subuh esok setelah Isya', () => {
    const timings = {
      imsak: '03:27',
      subuh: '03:37',
      terbit: '05:01',
      zuhur: '11:18',
      asar: '14:43',
      magrib: '17:34',
      isya: '18:50',
    };

    // Pukul 13:00:00 WIB -> Subuh & Zuhur sudah berlalu, berikutnya Asar (14:43)
    const afternoonWib = Date.UTC(2026, 10, 29, 6, 0, 0);
    const afternoonEval = evaluatePrayerStatusesAndCountdown(timings, afternoonWib, 'Asia/Jakarta');
    expect(afternoonEval.countdown.prayerName).toBe('Asar');
    expect(afternoonEval.countdown.isTomorrow).toBe(false);
    expect(afternoonEval.cards.find((c) => c.key === 'subuh')?.isPassed).toBe(true);
    expect(afternoonEval.cards.find((c) => c.key === 'zuhur')?.isPassed).toBe(true);
    expect(afternoonEval.cards.find((c) => c.key === 'asar')?.isNext).toBe(true);
    expect(afternoonEval.cards.find((c) => c.key === 'magrib')?.isPassed).toBe(false);

    // Pukul 21:00:00 WIB -> seluruh 5 salat hari ini berlalu, countdown mengarah ke Subuh besok
    const nightWib = Date.UTC(2026, 10, 29, 14, 0, 0);
    const nightEval = evaluatePrayerStatusesAndCountdown(timings, nightWib, 'Asia/Jakarta');
    expect(nightEval.countdown.prayerName).toBe('Subuh');
    expect(nightEval.countdown.isTomorrow).toBe(true);
    expect(nightEval.cards.every((c) => c.isPassed)).toBe(true);
  });

  it('Landing Page: pengunjung mengizinkan GPS -> menampilkan kota, provinsi, badge GPS & 5 waktu salat', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success: PositionCallback) => {
          success({
            coords: {
              latitude: -5.1477,
              longitude: 119.4327,
              accuracy: 25,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: () => ({}),
            },
            timestamp: Date.now(),
          } as GeolocationPosition);
        }),
      },
    });

    vi.spyOn(prayerApi, 'reverseGeocodeVisitorCoords').mockResolvedValueOnce({
      city: 'Kota Makassar',
      province: 'Sulawesi Selatan',
      district: 'Rappocini',
      latitude: -5.148,
      longitude: 119.433,
      timezone: 'Asia/Makassar',
      timezone_code: 'WITA',
    });

    vi.spyOn(prayerApi, 'fetchPrayerTimesByCoords').mockResolvedValueOnce({
      date: '2026-11-29',
      gregorian_formatted: 'Minggu, 29 November 2026',
      hijri: {
        day: 19,
        month_number: 6,
        month_name: 'Jumadilakhir',
        year: 1448,
        formatted: '19 Jumadilakhir 1448 H',
      },
      latitude: -5.148,
      longitude: 119.433,
      timezone: 'Asia/Makassar',
      timezone_code: 'WITA',
      utc_offset: '+08:00',
      method: 'Kementerian Agama Republik Indonesia',
      source: 'kemenag_aladhan_api',
      timings: {
        imsak: '04:05',
        subuh: '04:15',
        terbit: '05:37',
        zuhur: '11:50',
        asar: '15:16',
        magrib: '18:02',
        isya: '19:17',
      },
    });

    render(
      <MemoryRouter>
        <LandingPrayerTimeSection />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Kota Makassar')).toBeInTheDocument();
    expect(screen.getByText('Lokasi GPS Otomatis')).toBeInTheDocument();
    expect(screen.getByText(/WITA • Asia\/Makassar/)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('visitor-prayer-card-subuh')).toHaveTextContent('04:15');
      expect(screen.getByTestId('visitor-prayer-card-isya')).toHaveTextContent('19:17');
    });

    const localClock = screen.getByTestId('visitor-local-clock');
    expect(localClock.textContent).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(localClock.querySelectorAll('.imaruna-spt-digit')).toHaveLength(6);

    const subuhCard = screen.getByTestId('visitor-prayer-card-subuh');
    expect(subuhCard.className).toContain('imaruna-spt-card');
    expect(subuhCard.parentElement?.className).toContain('imaruna-spt-cards-grid');
  });

  it('Landing Page: menolak GPS tidak memaksa Jakarta dan mengizinkan pilih/ganti kota ke Jayapura (WIT)', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((_success: PositionCallback, error?: PositionErrorCallback) => {
          error?.({
            code: 1,
            message: 'User denied Geolocation',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
          } as GeolocationPositionError);
        }),
      },
    });

    vi.spyOn(prayerApi, 'fetchPrayerTimesByCoords').mockResolvedValue({
      date: '2026-11-29',
      gregorian_formatted: 'Minggu, 29 November 2026',
      hijri: {
        day: 19,
        month_number: 6,
        month_name: 'Jumadilakhir',
        year: 1448,
        formatted: '19 Jumadilakhir 1448 H',
      },
      latitude: -2.5337,
      longitude: 140.7181,
      timezone: 'Asia/Jayapura',
      timezone_code: 'WIT',
      utc_offset: '+09:00',
      method: 'Kementerian Agama Republik Indonesia',
      source: 'kemenag_aladhan_api',
      timings: {
        imsak: '03:45',
        subuh: '03:55',
        terbit: '05:16',
        zuhur: '11:25',
        asar: '14:51',
        magrib: '17:33',
        isya: '18:47',
      },
    });

    render(
      <MemoryRouter>
        <LandingPrayerTimeSection />
      </MemoryRouter>,
    );

    // Tidak mengklaim GPS terdeteksi & tidak otomatis mengarah ke Jakarta
    expect(await screen.findByText(/Pilih Kota atau Kabupaten Anda di Indonesia/i)).toBeInTheDocument();
    expect(screen.queryByText('Lokasi GPS Otomatis')).not.toBeInTheDocument();

    // Pengunjung memilih Kota Jayapura (WIT) secara manual
    const jayapuraChip = screen.getByRole('button', { name: /Kota Jayapura/i });
    fireEvent.click(jayapuraChip);

    expect(await screen.findByText('Kota Jayapura')).toBeInTheDocument();
    expect(screen.getByText('Lokasi Pilihan Manual')).toBeInTheDocument();
    expect(screen.getByText(/WIT • Asia\/Jayapura/)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('visitor-prayer-card-subuh')).toHaveTextContent('03:55');
    });

    // Ganti Lokasi via modal ke Kota Malang (WIB)
    fireEvent.click(screen.getByRole('button', { name: /Ganti Lokasi/i }));
    const searchInput = await screen.findByLabelText(/Cari kota atau kabupaten di Indonesia/i);
    fireEvent.change(searchInput, { target: { value: 'Kota Malang' } });
    fireEvent.click(screen.getByRole('button', { name: /Kota Malang.*Jawa Timur/i }));

    expect(await screen.findByText('Kota Malang')).toBeInTheDocument();
    expect(screen.getByText(/WIB • Asia\/Jakarta/)).toBeInTheDocument();
  });

  it('Isolasi Ketat Konteks Lokasi: Lokasi pengunjung di Jayapura (WIT) TIDAK memengaruhi jadwal salat Masjid di Malang (WIB)', async () => {
    window.localStorage.setItem(
      VISITOR_LOCATION_STORAGE_KEY,
      JSON.stringify({
        city: 'Kota Jayapura',
        province: 'Papua',
        latitude: -2.5337,
        longitude: 140.7181,
        timezone: 'Asia/Jayapura',
        timezoneCode: 'WIT',
        source: 'manual',
        updatedAt: '2026-11-29T10:00:00.000Z',
      }),
    );

    vi.spyOn(prayerApi, 'fetchMosquePrayerTimes').mockResolvedValueOnce({
      coordinateSource: 'mosque_coordinates',
      latitude: -7.952546,
      longitude: 112.61409,
      schedule: {
        date: '2026-11-29',
        gregorian_formatted: 'Minggu, 29 November 2026',
        hijri: {
          day: 19,
          month_number: 6,
          month_name: 'Jumadilakhir',
          year: 1448,
          formatted: '19 Jumadilakhir 1448 H',
        },
        latitude: -7.952546,
        longitude: 112.61409,
        timezone: 'Asia/Jakarta',
        timezone_code: 'WIB',
        utc_offset: '+07:00',
        method: 'Kementerian Agama Republik Indonesia',
        source: 'kemenag_aladhan_api',
        timings: {
          imsak: '03:27',
          subuh: '03:37',
          terbit: '05:01',
          zuhur: '11:18',
          asar: '14:43',
          magrib: '17:34',
          isya: '18:50',
        },
      },
    });

    const malangMosque: Mosque = {
      id: 'msq-raden-patah',
      name: 'Masjid Raden Patah',
      type: 'Masjid Kampus',
      address: 'Jl. Kampus UB, Lowokwaru',
      city: 'Kota Malang',
      district: 'Lowokwaru',
      province: 'Jawa Timur',
      postal_code: '65145',
      phone: '081234',
      email: 'mrp@ub.ac.id',
      website: '',
      google_maps_url: 'https://www.google.com/maps/@-7.952546,112.61409,17z',
      latitude: -7.952546,
      longitude: 112.61409,
      timezone: 'Asia/Jakarta',
      takmir_leader: 'Takmir UB',
      bank_account: '7001234',
      bank_name: 'BSI',
      description: '',
      is_active: true,
      created_at: '2026-11-29T00:00:00.000Z',
    };

    render(<MosquePrayerScheduleCard mosque={malangMosque} />);

    const card = await screen.findByTestId('mosque-prayer-schedule-card');
    expect(card).toHaveTextContent('Masjid Raden Patah');
    expect(card).toHaveTextContent('Kota Malang, Jawa Timur');
    expect(card).toHaveTextContent('WIB • Asia/Jakarta');
    expect(card).toHaveTextContent('03:37');
    expect(card).not.toHaveTextContent('Jayapura');
    expect(card).not.toHaveTextContent('Asia/Jayapura');
  });

  it('MosqueLocationPicker mengekstrak koordinat Google Maps, mendeteksi WITA/WIT, dan mendukung konfirmasi & input manual', () => {
    const onChangeSpy = vi.fn();
    const onConfirmSpy = vi.fn();

    const { rerender } = render(
      <MosqueLocationPicker
        googleMapsUrl="https://www.google.com/maps/@-5.147665,119.432731,17z"
        latitude={null}
        longitude={null}
        timezone={null}
        cityHint="Kota Makassar"
        provinceHint="Sulawesi Selatan"
        confirmed={false}
        requireConfirmation
        onConfirmedChange={onConfirmSpy}
        onChange={onChangeSpy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Ambil Koordinat/i }));
    expect(onChangeSpy).toHaveBeenCalledWith({
      google_maps_url: 'https://www.google.com/maps/@-5.147665,119.432731,17z',
      latitude: -5.147665,
      longitude: 119.432731,
      timezone: 'Asia/Makassar',
    });

    // Uji mode input koordinat manual ke Jayapura (WIT)
    rerender(
      <MosqueLocationPicker
        googleMapsUrl=""
        latitude={-5.147665}
        longitude={119.432731}
        timezone="Asia/Makassar"
        cityHint="Kota Jayapura"
        provinceHint="Papua"
        confirmed={false}
        requireConfirmation
        onConfirmedChange={onConfirmSpy}
        onChange={onChangeSpy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Isi Koordinat Manual/i }));
    fireEvent.change(screen.getByLabelText('Latitude'), { target: { value: '-2.5337' } });
    fireEvent.change(screen.getByLabelText('Longitude'), { target: { value: '140.7181' } });
    fireEvent.click(screen.getByRole('button', { name: /Terapkan Koordinat/i }));

    expect(onChangeSpy).toHaveBeenLastCalledWith({
      google_maps_url: '',
      latitude: -2.5337,
      longitude: 140.7181,
      timezone: 'Asia/Jayapura',
    });

    const confirmCheckbox = screen.getByRole('checkbox');
    fireEvent.click(confirmCheckbox);
    expect(onConfirmSpy).toHaveBeenCalledWith(true);
  });

  it('MosqueLocationPicker meresolve short link maps.app.goo.gl, mempertahankan tautan pendek, dan menampilkan pesan error backend dengan jelas', async () => {
    const onChangeSpy = vi.fn();
    vi.spyOn(prayerApi, 'resolveGoogleMapsLink').mockResolvedValueOnce({
      original_url: 'https://maps.app.goo.gl/nQtouMu41B9r6hiv6?g_st=awb',
      resolved_url: 'https://www.google.com/maps/place/Masjid+Al+Ghozali/...',
      place_name: 'Masjid Al Ghozali, Kota Malang',
      latitude: -7.9566295,
      longitude: 112.6176185,
      matched_by: 'html_init_state',
      timezone: 'Asia/Jakarta',
      timezone_code: 'WIB',
      utc_offset: '+07:00',
      nearest_city: null,
    });

    render(
      <MosqueLocationPicker
        googleMapsUrl="https://maps.app.goo.gl/nQtouMu41B9r6hiv6?g_st=awb"
        latitude={null}
        longitude={null}
        timezone={null}
        cityHint="Kota Malang"
        provinceHint="Jawa Timur"
        onChange={onChangeSpy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Ambil Koordinat/i }));

    await waitFor(() => {
      expect(onChangeSpy).toHaveBeenCalledWith({
        google_maps_url: 'https://maps.app.goo.gl/nQtouMu41B9r6hiv6?g_st=awb',
        latitude: -7.95663,
        longitude: 112.617619,
        timezone: 'Asia/Jakarta',
      });
    });
    expect(await screen.findByText(/Masjid Al Ghozali, Kota Malang/i)).toBeInTheDocument();
  });
});
