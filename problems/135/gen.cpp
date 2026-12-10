#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*1301);
if(t==1){puts("6");return 0;}
if(t==2){puts("1");return 0;}
if(t==3){puts("1000000000000");return 0;}
if(t==4){puts("999999999999");return 0;}
if(t==5){puts("1000000");return 0;}
long long n=t<8?r()%10000000+1:r()%1000000000000LL+1;printf("%lld\n",n);}
