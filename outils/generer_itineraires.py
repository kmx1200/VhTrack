#!/usr/bin/env python3
"""Génère itineraires.json (liste des .gpx du dossier itineraires/).
Utilisation : python3 outils/generer_itineraires.py   (depuis la racine du projet)
Cloudflare Pages relié à Git : Build command = python3 outils/generer_itineraires.py, Output directory = /"""
import json, pathlib
racine = pathlib.Path(__file__).resolve().parent.parent
noms = sorted(p.name for p in (racine / "itineraires").glob("*.gpx"))
(racine / "itineraires.json").write_text(json.dumps(noms, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(noms), "itinéraire(s) :", ", ".join(noms))
