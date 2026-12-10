#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*719);
if(t==1){puts("5\n3 30 34 5 9");return 0;}
if(t==2){puts("3\n0 0 0");return 0;}
if(t==3){puts("4\n12 121 1212 12121");return 0;}
int n=t<5?20:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=r()%2*10;else if(t==6){int p[]={9,99,999,98,989,9899};x=p[r()%6];}else if(t==7)x=r()%1000;else x=r()%1000000001;printf("%lld ",x);}puts("");}
