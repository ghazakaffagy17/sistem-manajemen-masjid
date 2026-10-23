import '../models/activity_model.dart';
import '../services/app_state.dart';

/// Kontrak Repository Kegiatan untuk REST API Express.js
abstract class ActivityRepository {
  Future<List<ActivityModel>> getActivities(String mosqueId);
  Future<void> createActivity(ActivityModel activity);
  Future<void> updateActivity(ActivityModel activity);
  Future<void> deleteActivity(String id);
}

/// Implementasi lokal berbasis AppState
class LocalActivityRepository implements ActivityRepository {
  final AppState _appState;

  LocalActivityRepository(this._appState);

  @override
  Future<List<ActivityModel>> getActivities(String mosqueId) async {
    return _appState.activities.where((a) => a.mosqueId == mosqueId).toList();
  }

  @override
  Future<void> createActivity(ActivityModel activity) async {
    await _appState.addActivity(activity);
  }

  @override
  Future<void> updateActivity(ActivityModel activity) async {
    await _appState.updateActivity(activity);
  }

  @override
  Future<void> deleteActivity(String id) async {
    await _appState.deleteActivity(id);
  }
}
