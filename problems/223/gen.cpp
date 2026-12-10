#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*463);
if(t==1){puts("3\n1 2\n1 3\n2 4");return 0;}
if(t==2){puts("2\n999999999 1000000000\n999999998 999999999");return 0;}
int n=t<5?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long a,b;if(t==3||t==6){long long k=r()%1000+1;a=(r()%5+1)*k;b=(r()%5+1)*k;}else if(t==7){a=1000000000-(long long)(r()%3);b=1000000000-(long long)(r()%3);}else{a=r()%1000000000+1;b=r()%1000000000+1;}printf("%lld %lld\n",a,b);}}
