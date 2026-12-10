#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*61);
if(t==1){puts("10 2");return 0;}
if(t==2){puts("1 2");return 0;}
if(t==3){puts("1000000000000000000 2");return 0;}
if(t==4){puts("1000000000000000000 999999937");return 0;}
if(t==5){puts("999999936 999999937");return 0;}
long long pr[]={3,5,7,11,13,97,1009,999983};
printf("%lld %lld\n",(long long)(r()%1000000000000000000LL+1),pr[r()%8]);}
