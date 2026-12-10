#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*77);
if(t==1){puts("3 5 2 8 7 0");return 0;}
if(t==2){puts("0");return 0;}
if(t==3){puts("-3 5 -7 2 0");return 0;}
int n=t<6?100:1000000;
for(int i=0;i<n;i++){long long x;do{x=t<6?(long long)(r()%21)-10:(long long)(r()%2000000001)-1000000000;}while(!x);printf("%lld ",x);}puts("0");}
