#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*4441);
const long long E=1000000000000000000LL;
if(t==1){puts("3");return 0;}
if(t==2){puts("1");return 0;}
if(t==3){puts("1000000006");return 0;}
if(t==4){puts("1000000007");return 0;}
if(t==5){printf("%lld\n",E);return 0;}
if(t==6){puts("100000");return 0;}
printf("%lld\n",(long long)(r()%E+1));}
