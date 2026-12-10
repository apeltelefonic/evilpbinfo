#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*733);
if(t==1){puts("7\n1 5\n1 9\n3\n2\n3\n2\n3");return 0;}
if(t==2){puts("2\n2\n3");return 0;}
int q=t<5?30:200000;printf("%d\n",q);
for(int i=0;i<q-1;i++){int o=r()%(t==6?6:4);if(o==0||o>=4)printf("1 %lld\n",t==7?(long long)i:(long long)(r()%2000000001)-1000000000);else if(o==1)puts("2");else puts("3");}puts("3");}
