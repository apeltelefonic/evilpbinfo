#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*2027);
const long long E=1000000000000000000LL;
if(t==1){puts("10");return 0;}
if(t==2){puts("0");return 0;}
if(t==3){puts("1");return 0;}
if(t==4){printf("%lld\n",E);return 0;}
if(t==5){long long x=1;for(int i=0;i<37;i++)x*=3;printf("%lld\n",x);return 0;}
if(t==6){long long x=1;for(int i=0;i<37;i++)x*=3;printf("%lld\n",x-1);return 0;}
printf("%lld\n",(long long)(r()%(E+1)));}
