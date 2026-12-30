"""Aggregate normalized event counts exported by game, cohort, country and language.
CSV columns: country,site_lang,game_id,cohort_day,event_name,event_count.
Include recommendation_source=finish for post-game recommendation events.
cohort_day is the UTC epoch day recorded by shared/locale.js.
"""
import argparse
import csv
import datetime
import sys
from collections import Counter, defaultdict

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('csv')
parser.add_argument('--as-of', type=datetime.date.fromisoformat, default=datetime.datetime.now(datetime.timezone.utc).date())
options = parser.parse_args()
today = (options.as_of - datetime.date(1970, 1, 1)).days
totals = defaultdict(Counter)
with open(options.csv, encoding='utf-8-sig') as source:
    for row in csv.DictReader(source):
        country = row['country']
        if country not in ('CN','China','US','GB','DE','FR','ES','IT','United States','United Kingdom','Germany','France','Spain','Italy'):
            continue
        key = (country,row['site_lang'],row['game_id'],row.get('device_category') or 'all',row.get('portal_lang') or row['site_lang'])
        name = row['event_name']
        n = int(row['event_count'])
        if name in ('recommend_view','recommend_click','recommend_start') and row.get('recommendation_source') != 'finish':
            continue
        totals[key][name] += n
        if name in ('arcade_first','arcade_return_d1','arcade_return_d7'):
            age = today - int(row['cohort_day'])
            for day in (1,7):
                if age <= day:
                    continue
                if name == 'arcade_first':
                    totals[key]['eligible'+str(day)] += n
                elif name == 'arcade_return_d'+str(day):
                    totals[key]['returned'+str(day)] += n

def percentage(n,d):
    return f'{100*n/d:.2f}%' if d else ''

out = csv.writer(sys.stdout)
out.writerow(['country','lang','game','device','portal','views','interactions','interaction_rate','quest_starts','quest_completions','club_opens','medal_unlocks','finish_recommend_views','finish_recommend_clicks','finish_ctr','finish_starts','click_to_start','D1_base','D1','D7_base','D7'])
for key,t in sorted(totals.items()):
    views,actions = t['arcade_view'],t['arcade_interaction']
    out.writerow([*key,views,actions,percentage(actions,views),t['quest_first_action'],t['quest_complete'],
                  t['club_open'],t['medal_unlock'],t['recommend_view'],t['recommend_click'],
                  percentage(t['recommend_click'],t['recommend_view']),t['recommend_start'],
                  percentage(t['recommend_start'],t['recommend_click']),t['eligible1'],
                  percentage(t['returned1'],t['eligible1']),t['eligible7'],
                  percentage(t['returned7'],t['eligible7'])])
