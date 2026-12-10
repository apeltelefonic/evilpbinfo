#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*911);
if(t==1){puts("1000 10 1500");return 0;}
if(t==2){puts("5000 7 100");return 0;}
if(t==3){puts("100 1 1000000000000");return 0;}
if(t==4){puts("1000000000 100 1000000000000");return 0;}
if(t==5){puts("199 1 200");return 0;}
long long d=r()%999999901+100,p=r()%100+1,T=r()%1000000000000LL+1;if(t<8)p=r()%5+1;printf("%lld %lld %lld\n",d,p,T);}
