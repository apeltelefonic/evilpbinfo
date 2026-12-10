#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*163);
if(t==1){puts("3\n121 33 4");return 0;}
if(t==2){puts("1\n0");return 0;}
if(t==3){puts("2\n98 89");return 0;}
int n=t<6?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==6){x=0;for(int j=0;j<17;j++)x=x*10+(r()%3?7:r()%10);}else x=r()%1000000000000000001ULL;if(t<6)x%=1000;printf("%lld ",x);}puts("");}
