from django.shortcuts import render

def home(request):
    return render(request, 'gameplay/home.html')

def level1(request):
    return render(request, 'gameplay/level1.html')

def level2(request):
    return render(request, 'gameplay/level2.html')

def level3(request):
    return render(request, 'gameplay/level3.html')

def level4(request):
    return render(request, 'gameplay/level4.html')

def level5(request):
    return render(request, 'gameplay/level5.html')

def result(request):
    return render(request, 'gameplay/result.html')
