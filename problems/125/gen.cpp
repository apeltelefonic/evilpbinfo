#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*31337);
const long long E=1000000000000000000LL;
if(t==1){puts("12345 678");return 0;}
if(t==2){puts("0 5");return 0;}
if(t==3){printf("%lld %lld\n",E,E);return 0;}
if(t==4){puts("999999999999999999 999999999999999999");return 0;}
if(t==5){puts("123456789012345 1");return 0;}
long long a=r()%(E+1),b=r()%(E+1);if(t==6)a=a/100*100+5,b=b/100*100+1;printf("%lld %lld\n",a,b);}
