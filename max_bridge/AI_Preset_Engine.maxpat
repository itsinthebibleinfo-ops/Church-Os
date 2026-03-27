{
	"patcher" :
	{
		"fileversion" : 1,
		"appversion" :
		{
			"major" : 9,
			"minor" : 0,
			"revision" : 10,
			"architecture" : "x64",
			"modernui" : 1
		},
		"classnamespace" : "box",
		"rect" : [ 80, 80, 1050, 920 ],
		"bglocked" : 0,
		"openinpresentation" : 0,
		"default_fontsize" : 12.0,
		"default_fontface" : 0,
		"default_fontname" : "Arial",
		"gridsize" : [ 15.0, 15.0 ],
		"gridsnaponopen" : 1,
		"objectsnaponopen" : 1,
		"statusbarvisible" : 2,
		"toolbarvisible" : 1,
		"description" : "AI Preset Engine v3.0",
		"tags" : "ai preset",
		"boxes" : [

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "AI PRESET ENGINE v3.0 - Hybrid Parameter Controller",
					"patching_rect" : [ 30.0, 12.0, 560.0, 23.0 ],
					"fontface" : 1,
					"fontsize" : 15.0,
					"numinlets" : 1,
					"id" : "obj-title",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "JS resolves device paths + param names -> outlet 0 -> native [live.object] moves knobs",
					"patching_rect" : [ 30.0, 36.0, 700.0, 20.0 ],
					"numinlets" : 1,
					"textcolor" : [ 0.5, 0.5, 0.5, 1.0 ],
					"id" : "obj-subtitle",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "panel",
					"patching_rect" : [ 30.0, 58.0, 700.0, 4.0 ],
					"numinlets" : 1,
					"id" : "obj-sep0",
					"numoutlets" : 0,
					"mode" : 0,
					"bgcolor" : [ 0.5, 0.5, 0.5, 0.3 ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "live.thisdevice",
					"patching_rect" : [ 30.0, 70.0, 120.0, 20.0 ],
					"numinlets" : 0,
					"id" : "obj-thisdevice",
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- Bangs when device is ready in Ableton (required for JS path resolution)",
					"patching_rect" : [ 160.0, 70.0, 500.0, 20.0 ],
					"numinlets" : 1,
					"id" : "obj-c-thisdevice",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "js retrieve_and_apply.js",
					"patching_rect" : [ 30.0, 105.0, 240.0, 22.0 ],
					"outlettype" : [ "", "" ],
					"numinlets" : 1,
					"id" : "obj-js",
					"numoutlets" : 2,
					"saved_object_attributes" :
					{
						"filename" : "retrieve_and_apply.js",
						"parameter_enable" : 0
					}
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- JS brain: device discovery, param mapping, value clamping (2 outlets)",
					"patching_rect" : [ 285.0, 107.0, 450.0, 20.0 ],
					"numinlets" : 1,
					"id" : "obj-c-js",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "print DEBUG:",
					"patching_rect" : [ 570.0, 105.0, 100.0, 22.0 ],
					"numinlets" : 1,
					"id" : "obj-print-debug",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "route path set done error",
					"patching_rect" : [ 30.0, 145.0, 225.0, 22.0 ],
					"outlettype" : [ "", "", "", "", "" ],
					"numinlets" : 1,
					"id" : "obj-route",
					"numoutlets" : 5
				}
			},





			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "prepend path",
					"patching_rect" : [ 30.0, 185.0, 95.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-prepend-path",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "prepend set",
					"patching_rect" : [ 145.0, 185.0, 85.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-prepend-set",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "print STATUS:",
					"patching_rect" : [ 250.0, 185.0, 105.0, 22.0 ],
					"numinlets" : 1,
					"id" : "obj-print-status",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "print ERROR:",
					"patching_rect" : [ 370.0, 185.0, 100.0, 22.0 ],
					"numinlets" : 1,
					"id" : "obj-print-error",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "live.object",
					"patching_rect" : [ 30.0, 225.0, 200.0, 20.0 ],
					"numinlets" : 1,
					"id" : "obj-live-object",
					"numoutlets" : 1,
					"outlettype" : [ "" ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- NATIVE live.object - THIS ACTUALLY MOVES THE KNOBS",
					"patching_rect" : [ 240.0, 225.0, 500.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"textcolor" : [ 0.15, 0.65, 0.15, 1.0 ],
					"id" : "obj-c-live",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "print LIVE.OBJ:",
					"patching_rect" : [ 30.0, 258.0, 115.0, 22.0 ],
					"numinlets" : 1,
					"id" : "obj-print-liveobj",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "panel",
					"patching_rect" : [ 30.0, 292.0, 700.0, 4.0 ],
					"numinlets" : 1,
					"id" : "obj-sep1",
					"numoutlets" : 0,
					"mode" : 0,
					"bgcolor" : [ 0.5, 0.5, 0.5, 0.3 ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "TEST & DEBUG CONTROLS (click in locked mode)",
					"patching_rect" : [ 30.0, 300.0, 500.0, 21.0 ],
					"fontface" : 1,
					"fontsize" : 13.0,
					"numinlets" : 1,
					"id" : "obj-label-tests",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "button",
					"patching_rect" : [ 30.0, 332.0, 24.0, 24.0 ],
					"outlettype" : [ "bang" ],
					"numinlets" : 1,
					"parameter_enable" : 0,
					"id" : "obj-btn-bang",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- List all devices on this track (check Max Console)",
					"patching_rect" : [ 62.0, 334.0, 380.0, 20.0 ],
					"numinlets" : 1,
					"id" : "obj-c-bang",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "dump Wavetable",
					"patching_rect" : [ 30.0, 368.0, 125.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-msg-dump",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "test",
					"patching_rect" : [ 30.0, 402.0, 40.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-msg-test",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- PROOF OF LIFE - click, watch knobs. If a knob moves, the system works.",
					"patching_rect" : [ 80.0, 404.0, 600.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"textcolor" : [ 0.85, 0.15, 0.15, 1.0 ],
					"id" : "obj-c-test",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "test Filter 1 Freq 8000",
					"patching_rect" : [ 30.0, 436.0, 195.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-msg-test-specific",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "discover Wavetable",
					"patching_rect" : [ 30.0, 470.0, 148.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-msg-discover",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "panel",
					"patching_rect" : [ 30.0, 506.0, 700.0, 4.0 ],
					"numinlets" : 1,
					"id" : "obj-sep2",
					"numoutlets" : 0,
					"mode" : 0,
					"bgcolor" : [ 0.5, 0.5, 0.5, 0.3 ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "HTTP PIPELINE - FastAPI Backend (Render)",
					"patching_rect" : [ 30.0, 514.0, 500.0, 21.0 ],
					"fontface" : 1,
					"fontsize" : 13.0,
					"numinlets" : 1,
					"id" : "obj-label-http",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "loadbang",
					"patching_rect" : [ 570.0, 540.0, 70.0, 22.0 ],
					"outlettype" : [ "bang" ],
					"numinlets" : 1,
					"id" : "obj-loadbang",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "method post",
					"patching_rect" : [ 570.0, 572.0, 90.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-method-post",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "type application/json",
					"patching_rect" : [ 672.0, 572.0, 155.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-content-type",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "Prompt:",
					"patching_rect" : [ 30.0, 543.0, 55.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"id" : "obj-prompt-label",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "textedit",
					"text" : "warm ambient pad",
					"patching_rect" : [ 90.0, 540.0, 330.0, 24.0 ],
					"outlettype" : [ "", "int", "", "" ],
					"numinlets" : 1,
					"parameter_enable" : 0,
					"id" : "obj-prompt-input",
					"numoutlets" : 4
				}
			},

			{
				"box" :
				{
					"maxclass" : "button",
					"patching_rect" : [ 435.0, 540.0, 24.0, 24.0 ],
					"outlettype" : [ "bang" ],
					"numinlets" : 1,
					"parameter_enable" : 0,
					"id" : "obj-send-btn",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "button",
					"patching_rect" : [ 465.0, 540.0, 24.0, 24.0 ],
					"outlettype" : [ "bang" ],
					"numinlets" : 1,
					"parameter_enable" : 0,
					"id" : "obj-apply-btn",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "SEND",
					"patching_rect" : [ 468.0, 542.0, 50.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"id" : "obj-c-send",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "button",
					"patching_rect" : [ 495.0, 540.0, 24.0, 24.0 ],
					"outlettype" : [ "bang" ],
					"numinlets" : 1,
					"parameter_enable" : 0,
					"id" : "obj-check-btn",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "CHECK",
					"patching_rect" : [ 528.0, 542.0, 50.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"id" : "obj-c-check",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "t b b",
					"patching_rect" : [ 435.0, 572.0, 40.0, 22.0 ],
					"outlettype" : [ "bang", "bang" ],
					"numinlets" : 1,
					"id" : "obj-trigger",
					"numoutlets" : 2
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "sprintf symout {\"prompt\":\"%s\",\"top_k\":3}",
					"patching_rect" : [ 90.0, 572.0, 310.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-sprintf",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "apply",
					"patching_rect" : [ 465.0, 572.0, 50.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-msg-apply",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "prepend body",
					"patching_rect" : [ 90.0, 620.0, 105.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-prepend-body",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "maxurl https://ai-preset-engine.onrender.com/v2/generate",
					"patching_rect" : [ 30.0, 656.0, 430.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-maxurl",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "dict ai_response",
					"patching_rect" : [ 30.0, 690.0, 125.0, 22.0 ],
					"outlettype" : [ "dictionary", "", "", "", "" ],
					"numinlets" : 2,
					"id" : "obj-response-dict",
					"numoutlets" : 5,
					"saved_object_attributes" :
					{
						"embed" : 0,
						"legacy" : 1,
						"parameter_enable" : 0,
						"parameter_mappable" : 0
					}
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "maxurl http://127.0.0.1:8000/pending_preset",
					"patching_rect" : [ 30.0, 656.0, 350.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 1,
					"id" : "obj-maxurl-local",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "<- maxurl for local server (web UI integration)",
					"patching_rect" : [ 390.0, 658.0, 400.0, 20.0 ],
					"fontface" : 1,
					"numinlets" : 1,
					"textcolor" : [ 0.85, 0.5, 0.0, 1.0 ],
					"id" : "obj-c-maxurl-local",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "newobj",
					"text" : "dict pending_preset",
					"patching_rect" : [ 30.0, 690.0, 150.0, 22.0 ],
					"outlettype" : [ "dictionary", "", "", "", "" ],
					"numinlets" : 2,
					"id" : "obj-pending-dict",
					"numoutlets" : 5,
					"saved_object_attributes" :
					{
						"embed" : 0,
						"legacy" : 1,
						"parameter_enable" : 0,
						"parameter_mappable" : 0
					}
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "Response stored here - JS unwraps results[0] automatically",
					"patching_rect" : [ 165.0, 692.0, 420.0, 20.0 ],
					"numinlets" : 1,
					"id" : "obj-c-response",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "panel",
					"patching_rect" : [ 30.0, 720.0, 700.0, 4.0 ],
					"numinlets" : 1,
					"id" : "obj-sep3",
					"numoutlets" : 0,
					"mode" : 0,
					"bgcolor" : [ 0.5, 0.5, 0.5, 0.3 ]
				}
			},

			{
				"box" :
				{
					"maxclass" : "comment",
					"text" : "STATUS DISPLAY",
					"patching_rect" : [ 30.0, 728.0, 200.0, 21.0 ],
					"fontface" : 1,
					"fontsize" : 13.0,
					"numinlets" : 1,
					"id" : "obj-label-status",
					"numoutlets" : 0
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "Ready",
					"patching_rect" : [ 30.0, 755.0, 200.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-status-msg",
					"numoutlets" : 1
				}
			},

			{
				"box" :
				{
					"maxclass" : "message",
					"text" : "No errors",
					"patching_rect" : [ 250.0, 755.0, 200.0, 22.0 ],
					"outlettype" : [ "" ],
					"numinlets" : 2,
					"id" : "obj-error-msg",
					"numoutlets" : 1
				}
			}

		],

		"lines" : [

			{ "patchline" : { "source" : [ "obj-thisdevice", 0 ], "destination" : [ "obj-js", 0 ] } },

			{ "patchline" : { "source" : [ "obj-js", 0 ], "destination" : [ "obj-route", 0 ] } },
			{ "patchline" : { "source" : [ "obj-js", 1 ], "destination" : [ "obj-print-debug", 0 ] } },

			{ "patchline" : { "source" : [ "obj-route", 0 ], "destination" : [ "obj-prepend-path", 0 ] } },
			{ "patchline" : { "source" : [ "obj-route", 1 ], "destination" : [ "obj-prepend-set", 0 ] } },
			{ "patchline" : { "source" : [ "obj-route", 2 ], "destination" : [ "obj-status-msg", 0 ] } },
			{ "patchline" : { "source" : [ "obj-route", 3 ], "destination" : [ "obj-error-msg", 0 ] } },
			{ "patchline" : { "source" : [ "obj-prepend-path", 0 ], "destination" : [ "obj-live-object", 0 ] } },
			{ "patchline" : { "source" : [ "obj-prepend-set", 0 ], "destination" : [ "obj-live-object", 0 ] } },



			{ "patchline" : { "source" : [ "obj-live-object", 0 ], "destination" : [ "obj-print-liveobj", 0 ] } },

			{ "patchline" : { "source" : [ "obj-btn-bang", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-msg-dump", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-msg-test", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-msg-test-specific", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-msg-discover", 0 ], "destination" : [ "obj-js", 0 ] } },

			{ "patchline" : { "source" : [ "obj-loadbang", 0 ], "destination" : [ "obj-content-type", 0 ], "order" : 0 } },
			{ "patchline" : { "source" : [ "obj-loadbang", 0 ], "destination" : [ "obj-method-post", 0 ], "order" : 1 } },
			{ "patchline" : { "source" : [ "obj-method-post", 0 ], "destination" : [ "obj-maxurl", 0 ] } },
			{ "patchline" : { "source" : [ "obj-content-type", 0 ], "destination" : [ "obj-maxurl", 0 ] } },

			{ "patchline" : { "source" : [ "obj-send-btn", 0 ], "destination" : [ "obj-trigger", 0 ] } },
			{ "patchline" : { "source" : [ "obj-apply-btn", 0 ], "destination" : [ "obj-msg-apply", 0 ] } },
			{ "patchline" : { "source" : [ "obj-check-btn", 0 ], "destination" : [ "obj-maxurl-local", 0 ] } },
			{ "patchline" : { "source" : [ "obj-msg-apply", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-trigger", 1 ], "destination" : [ "obj-prompt-input", 0 ] } },
			{ "patchline" : { "source" : [ "obj-prompt-input", 0 ], "destination" : [ "obj-sprintf", 0 ] } },
			{ "patchline" : { "source" : [ "obj-sprintf", 0 ], "destination" : [ "obj-prepend-body", 0 ] } },
			{ "patchline" : { "source" : [ "obj-prepend-body", 0 ], "destination" : [ "obj-maxurl", 0 ] } },
			{ "patchline" : { "source" : [ "obj-trigger", 0 ], "destination" : [ "obj-maxurl", 0 ] } },

			{ "patchline" : { "source" : [ "obj-maxurl", 0 ], "destination" : [ "obj-response-dict", 0 ] } },
			{ "patchline" : { "source" : [ "obj-maxurl-local", 0 ], "destination" : [ "obj-pending-dict", 0 ] } },
			{ "patchline" : { "source" : [ "obj-response-dict", 0 ], "destination" : [ "obj-js", 0 ] } },
			{ "patchline" : { "source" : [ "obj-pending-dict", 0 ], "destination" : [ "obj-js", 0 ] } }

		]
	}
}
