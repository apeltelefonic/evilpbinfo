#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*104729);
const long long E=1000000000000000000LL;
if(t==1){puts("17 5");return 0;}
if(t==2){puts("1 1");return 0;}
if(t==3){puts("5 10");return 0;}
if(t==4){printf("%lld 1\n",E);return 0;}
if(t==5){printf("%lld %lld\n",E,E-1);return 0;}
if(t==6){printf("%lld %lld\n",E,E);return 0;}
long long n=r()%E+1,k=t<8?r()%1000+1:r()%E+1;printf("%lld %lld\n",n,k);}
