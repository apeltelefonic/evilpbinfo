#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919);
if(t==1){puts("100000");return 0;}
if(t==2){puts("0");return 0;}
if(t==3){puts("86399");return 0;}
if(t==4){puts("1000000000000000");return 0;}
if(t==5){puts("86400");return 0;}
long long lim=t<7?100000000LL:1000000000000000LL;printf("%lld\n",(long long)(r()%(lim+1)));}
