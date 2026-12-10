#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*151);
if(t==1){puts("6 5\n1 2 3 2 5 1");return 0;}
if(t==2){puts("3 1000000000000000\n1 1 1");return 0;}
int n=t<5?40:1000000;vector<long long>a(n);long long k;
if(t==10){for(auto&x:a)x=1000000000;k=1000000000000000LL;}
else{int M=t<5?5:t==6?1:t==7?3:t==8?2:100;for(auto&x:a)x=r()%M+1;
 if(t<5)k=7;else if(t==6)k=1000;else if(t==7)k=10;else if(t==8)k=1000;else{k=0;for(int i=0;i<1000;i++)k+=a[i];}}
printf("%d %lld\n",n,k);for(auto x:a)printf("%lld ",x);puts("");}
