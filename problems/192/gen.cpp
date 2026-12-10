#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*307);
if(t==1){puts("6\n1 2 9 13 25 97");return 0;}
if(t==2){puts("4\n0 1 4 1000000000");return 0;}
int n=t<5?30:1000;printf("%d\n",n);
long long big[]={999999937,999999929,999999893,999999883,999999797,999999761,999999757,999999751,999999739,999999733};
for(int i=0;i<n;i++){long long x;if(t==9)x=big[i%10];else if(t==10)x=999999937LL*(i%2)+ (i%2?0:961);else if(t<5)x=r()%100;else x=r()%1000000001;printf("%lld ",x);}puts("");}
